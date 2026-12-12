"use client";

import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { Edges, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { CanvasTexture, Group, MathUtils, SRGBColorSpace } from "three";
import styles from "./bookImage.module.scss";

// hooks & utils
import { MAX_SHELF_INNER_WIDTH, MIN_SHELF_INNER_WIDTH } from "@/utils/book/bookshelfLimits";
import { getExposedBookFaces } from "@/utils/book/exposedBookFaces";

// components
import BookMesh, { disposeBookTextures } from "./bookMesh";

// 책장에 꽂을 도서 (크기 단위: mm)
export type BookshelfBook = {
    itemId: string;
    cover: string;
    sideCover: string;
    backCover: string;
    width: number;
    height: number;
    thickness: number;
};

type BookshelfMaterial = {
    type: "wood" | "white" | "transparent";
    label: string;
};

type BoardProps = {
    size: [number, number, number];
    position: [number, number, number];
    material: BookshelfMaterial;
    woodTexture: CanvasTexture;
};

type ShelfBookProps = {
    // 책장에 꽂혀 있을 때의 위치
    position: [number, number, number];
    isSelected: boolean;
    onClick: (event: ThreeEvent<MouseEvent>) => void;
    children: ReactNode;
};

type BookshelfProps = {
    shelves: BookshelfBook[][];
    material: BookshelfMaterial;
    focusedShelf: number | null;
    selectedBookId: string | null;
    onSelectBook: (itemId: string | null) => void;
    playInsert: boolean;
};

type Bookshelf3DViewerProps = {
    // 단별로 꽂힌 책 (위에서부터 1단, 각 단은 왼쪽부터 꽂힌 순서)
    shelves: BookshelfBook[][];
    // 책장 재질 (0: 나무, 1: 흰색, 2: 투명)
    material: number;
    onMaterialChange: (material: number) => void;
    // 확대해서 볼 단 (0: 1단, null: 책장 전체)
    focusedShelf: number | null;
    onFocusedShelfChange: (shelfIndex: number | null) => void;
    // 선택한 책의 상품번호 (null: 선택한 책 없음)
    selectedBookId: string | null;
    onSelectBook: (itemId: string | null) => void;
    // 책이 차례로 책장에 꽂히는 움직임을 재생할지 여부 (false: 준비되는 대로 바로 표시)
    playInsert: boolean;
};

// 책장 재질 (나무, 흰색: 유광, 투명: 외곽선만 남기고 투명하게 표시)
// - 배열 순서가 저장되는 재질 값(0, 1, 2)
const materials: BookshelfMaterial[] = [
    { type: "wood", label: "나무" },
    { type: "white", label: "흰색" },
    { type: "transparent", label: "투명" },
];

// 재질별 선 색상 (판재 모서리, 투명 책장의 외곽선)
const EDGE_COLORS = { wood: "#6f4e2c", white: "#c4c4c4", transparent: "#555555" };

// 책장 치수 (단위: mm)
const BOARD_THICKNESS = 18; // 판재 두께
const BACK_THICKNESS = 5; // 뒤판 두께
const HEAD_ROOM = 30; // 가장 높은 책과 윗판 사이 여유
const DEPTH_MARGIN = 20; // 가장 넓은 책과 책장 앞쪽 사이 여유
const MIN_SHELF_HEIGHT = 250; // 한 단의 최소 안쪽 높이
const MIN_INNER_DEPTH = 170; // 최소 안쪽 깊이
const SELECTED_PULL_OUT = 40; // 선택한 책을 앞으로 빼내는 거리

// 누른 위치에서 이 거리(px)보다 많이 움직인 뒤 손을 떼면 누르기가 아닌 드래그(회전)로 판단
const CLICK_TOLERANCE = 5;

// 그림자를 계산하는 범위 (화면 중심에서부터의 거리, 화면에 보이는 영역을 모두 덮는 크기)
const SHADOW_RANGE = 10;

// 나뭇결 무늬 텍스처 생성 (이미지 파일 없이 캔버스에 직접 그림)
function createWoodTexture(): CanvasTexture {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext("2d");

    if (context) {
        context.fillStyle = "#b98a57";
        context.fillRect(0, 0, canvas.width, canvas.height);

        // 굵기와 밝기가 조금씩 다른 물결 모양의 결을 여러 줄 그리기
        for (let y = 0; y < canvas.height; y += 2 + Math.random() * 7) {
            const isDark = Math.random() < 0.6;
            const opacity = 0.05 + Math.random() * 0.16;
            const waveHeight = 2 + Math.random() * 5;
            const waveLength = 70 + Math.random() * 120;
            const waveStart = Math.random() * Math.PI * 2;

            context.strokeStyle = isDark ? `rgba(84, 52, 22, ${opacity})` : `rgba(236, 203, 152, ${opacity})`;
            context.lineWidth = 0.6 + Math.random() * 2.2;
            context.beginPath();
            for (let x = 0; x <= canvas.width; x += 16) {
                context.lineTo(x, y + Math.sin(x / waveLength + waveStart) * waveHeight);
            }
            context.stroke();
        }
    }

    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
}

// 책장을 이루는 판재 (투명 책장은 그림자를 드리우지 않음)
const Board = ({ size, position, material, woodTexture }: BoardProps) => (
    <mesh position={position} castShadow={material.type !== "transparent"} receiveShadow>
        <boxGeometry args={size} />
        {material.type === "wood" && <meshStandardMaterial map={woodTexture} roughness={0.75} />}
        {material.type === "white" && <meshPhysicalMaterial color="#ffffff" roughness={0.12} clearcoat={1} />}
        {material.type === "transparent" && (
            <meshBasicMaterial color="#ffffff" transparent opacity={0.1} depthWrite={false} />
        )}
        {/* 투명 책장은 판재마다 선을 그리지 않고 책장 외곽선만 표시 */}
        {material.type !== "transparent" && <Edges color={EDGE_COLORS[material.type]} />}
    </mesh>
);

// 책장에 꽂힌 책 (선택하면 앞으로 부드럽게 빠져나오고, 선택이 풀리면 다시 들어감)
const ShelfBook = ({ position, isSelected, onClick, children }: ShelfBookProps) => {
    const pullOutRef = useRef<Group>(null);
    const invalidate = useThree((state) => state.invalidate);
    const pullOut = isSelected ? SELECTED_PULL_OUT : 0;

    useEffect(() => {
        invalidate();
    }, [pullOut, invalidate]);

    useFrame(() => {
        const pullOutPosition = pullOutRef.current?.position;
        if (!pullOutPosition) return;

        if (Math.abs(pullOutPosition.x - pullOut) > 0.1) {
            pullOutPosition.x = MathUtils.lerp(pullOutPosition.x, pullOut, 0.1);
            invalidate();
        } else {
            pullOutPosition.x = pullOut;
        }
    });

    return (
        <group position={position} onClick={onClick}>
            <group ref={pullOutRef}>{children}</group>
        </group>
    );
};

// 단마다 책을 왼쪽부터 순서대로 딱 붙여 꽂은 책장
// - 폭은 책이 가장 많이 꽂힌 단에, 단 높이와 깊이는 가장 큰 책에 맞춰 결정 (모든 단이 같은 크기)
// - 한 단을 확대하면 그 단이 화면 가운데에 크게 보이도록 이동
// - 책을 선택하면 나머지 책은 어둡게 표시
const Bookshelf = ({
    shelves,
    material,
    focusedShelf,
    selectedBookId,
    onSelectBook,
    playInsert,
}: BookshelfProps) => {
    const viewport = useThree((state) => state.viewport);
    const invalidate = useThree((state) => state.invalidate);
    const woodTexture = useMemo(createWoodTexture, []);
    const bookshelfRef = useRef<Group>(null);

    const allBooks = shelves.flat();
    const tallestHeight = Math.max(0, ...allBooks.map((book) => book.height));
    const widestWidth = Math.max(0, ...allBooks.map((book) => book.width));

    // 단의 안쪽 폭: 두께 합이 가장 큰 단에 맞추되 최소 폭과 최대 폭 사이로 제한
    const widestShelfThickness = Math.max(
        ...shelves.map((books) => books.reduce((sum, book) => sum + book.thickness, 0))
    );
    const innerWidth = Math.min(Math.max(widestShelfThickness, MIN_SHELF_INNER_WIDTH), MAX_SHELF_INNER_WIDTH);

    const shelfHeight = Math.max(tallestHeight + HEAD_ROOM, MIN_SHELF_HEIGHT); // 한 단의 안쪽 높이
    const innerDepth = Math.max(widestWidth + DEPTH_MARGIN, MIN_INNER_DEPTH);

    const outerWidth = innerWidth + BOARD_THICKNESS * 2;
    const outerHeight = shelves.length * (shelfHeight + BOARD_THICKNESS) + BOARD_THICKNESS;
    const outerDepth = innerDepth + BACK_THICKNESS;

    // 책장 중심이 원점 (x: 앞뒤, y: 위아래, z: 좌우 / 카메라 기준 +z가 화면 왼쪽)
    const boardX = BACK_THICKNESS / 2; // 뒤판을 제외한 판재의 중심
    const leftWallZ = outerWidth / 2 - BOARD_THICKNESS; // 왼쪽 벽 안쪽 면

    // 각 단에서 책이 놓이는 바닥 높이 (위에서부터 1단)
    const getFloorY = (shelfIndex: number) =>
        outerHeight / 2 - BOARD_THICKNESS - shelfHeight - shelfIndex * (shelfHeight + BOARD_THICKNESS);

    // 돌려 봐도 화면에 들어오도록 크기 조정 (mm → 화면 크기)
    // - 한 단을 확대할 때는 그 단의 높이에 맞추고, 그 단의 중심이 화면 가운데에 오도록 위아래로 이동
    const widthWhenRotated = Math.hypot(outerWidth, outerDepth);
    const heightToFit = focusedShelf === null ? outerHeight : shelfHeight + BOARD_THICKNESS * 2;
    const centerY = focusedShelf === null ? 0 : getFloorY(focusedShelf) + shelfHeight / 2;
    const scale = Math.min(viewport.width / (widthWhenRotated * 1.1), viewport.height / (heightToFit * 1.45));
    const offsetY = -centerY * scale;

    // 처음에는 애니메이션 없이 배치
    const [initialView] = useState({ scale, offsetY });

    useEffect(() => {
        invalidate();
    }, [scale, offsetY, invalidate]);

    // 크기와 위치가 바뀌면 부드럽게 이동
    useFrame(() => {
        const bookshelf = bookshelfRef.current;
        if (!bookshelf) return;

        const isMoving =
            Math.abs(bookshelf.scale.x - scale) > scale * 0.001 || Math.abs(bookshelf.position.y - offsetY) > 0.001;

        if (isMoving) {
            bookshelf.scale.setScalar(MathUtils.lerp(bookshelf.scale.x, scale, 0.1));
            bookshelf.position.y = MathUtils.lerp(bookshelf.position.y, offsetY, 0.1);
            invalidate();
        } else {
            bookshelf.scale.setScalar(scale);
            bookshelf.position.y = offsetY;
        }
    });

    // 책이나 판재를 눌렀을 때 선택 변경 (책: 그 책을 선택, 판재: 선택 해제)
    // - 드래그해서 책장을 돌린 경우는 제외 (delta: 누른 위치에서 손을 뗀 위치까지의 거리)
    const selectOnClick = (event: ThreeEvent<MouseEvent>, itemId: string | null) => {
        event.stopPropagation();
        if (event.delta > CLICK_TOLERANCE) return;
        onSelectBook(itemId);
    };

    return (
        <group ref={bookshelfRef} scale={initialView.scale} position={[0, initialView.offsetY, 0]}>
            {/* 판재 (투명 책장은 판재 너머의 책을 누를 수 있도록 판재가 누르기를 가로채지 않음) */}
            <group onClick={material.type === "transparent" ? undefined : (event) => selectOnClick(event, null)}>
                {/* 윗판 */}
                <Board
                    size={[innerDepth, BOARD_THICKNESS, outerWidth]}
                    position={[boardX, outerHeight / 2 - BOARD_THICKNESS / 2, 0]}
                    material={material}
                    woodTexture={woodTexture}
                />
                {/* 각 단의 바닥판 */}
                {shelves.map((_, shelfIndex) => (
                    <Board
                        key={shelfIndex}
                        size={[innerDepth, BOARD_THICKNESS, outerWidth]}
                        position={[boardX, getFloorY(shelfIndex) - BOARD_THICKNESS / 2, 0]}
                        material={material}
                        woodTexture={woodTexture}
                    />
                ))}
                {/* 단 사이의 왼쪽 벽, 오른쪽 벽 */}
                {shelves.map((_, shelfIndex) => (
                    <group key={shelfIndex} position={[boardX, getFloorY(shelfIndex) + shelfHeight / 2, 0]}>
                        <Board
                            size={[innerDepth, shelfHeight, BOARD_THICKNESS]}
                            position={[0, 0, outerWidth / 2 - BOARD_THICKNESS / 2]}
                            material={material}
                            woodTexture={woodTexture}
                        />
                        <Board
                            size={[innerDepth, shelfHeight, BOARD_THICKNESS]}
                            position={[0, 0, -outerWidth / 2 + BOARD_THICKNESS / 2]}
                            material={material}
                            woodTexture={woodTexture}
                        />
                    </group>
                ))}
                {/* 뒤판 */}
                <Board
                    size={[BACK_THICKNESS, outerHeight, outerWidth]}
                    position={[-outerDepth / 2 + BACK_THICKNESS / 2, 0, 0]}
                    material={material}
                    woodTexture={woodTexture}
                />
            </group>

            {/* 투명 책장의 외곽선 (책장 바깥 모서리, 정면에서 보이는 각 단의 안쪽 테두리) */}
            {material.type === "transparent" && (
                <>
                    <mesh>
                        <boxGeometry args={[outerDepth, outerHeight, outerWidth]} />
                        <meshBasicMaterial visible={false} />
                        <Edges color={EDGE_COLORS.transparent} />
                    </mesh>
                    {shelves.map((_, shelfIndex) => (
                        <mesh
                            key={shelfIndex}
                            position={[outerDepth / 2, getFloorY(shelfIndex) + shelfHeight / 2, 0]}
                            rotation={[0, Math.PI / 2, 0]}
                        >
                            <planeGeometry args={[innerWidth, shelfHeight]} />
                            <meshBasicMaterial visible={false} />
                            <Edges color={EDGE_COLORS.transparent} />
                        </mesh>
                    ))}
                </>
            )}

            {/* 책등이 정면을 향하도록 뒤판에 붙여서 꽂기 */}
            {shelves.map((books, shelfIndex) => {
                // 옆 책에 가려진 표지, 뒷면은 이미지를 불러오지 않음
                // - 선택해서 빼낸 책과, 그 책이 빠지면서 드러나는 양옆 책의 면은 항상 불러옴
                const exposedFaces = getExposedBookFaces(books);

                return books.map((book, bookIndex) => {
                    // 왼쪽 벽에서부터 이 책 앞에 꽂힌 책들의 두께 합
                    const offset = books.slice(0, bookIndex).reduce((sum, prevBook) => sum + prevBook.thickness, 0);
                    const isSelected = book.itemId === selectedBookId;
                    const isNextSelected = books[bookIndex + 1]?.itemId === selectedBookId;
                    const isPrevSelected = books[bookIndex - 1]?.itemId === selectedBookId;

                    return (
                        <ShelfBook
                            key={book.itemId}
                            position={[
                                -outerDepth / 2 + BACK_THICKNESS + book.width / 2,
                                getFloorY(shelfIndex) + book.height / 2,
                                leftWallZ - offset - book.thickness / 2,
                            ]}
                            isSelected={isSelected}
                            onClick={(event) => selectOnClick(event, book.itemId)}
                        >
                            <BookMesh
                                cover={book.cover}
                                sideCover={book.sideCover}
                                backCover={book.backCover}
                                width={book.width}
                                height={book.height}
                                depth={book.thickness}
                                rotation={[0, Math.PI / 2, 0]}
                                dimmed={selectedBookId !== null && !isSelected}
                                lit
                                playInsert={playInsert}
                                coverHidden={!isSelected && !isNextSelected && !exposedFaces[bookIndex].cover}
                                backCoverHidden={!isSelected && !isPrevSelected && !exposedFaces[bookIndex].backCover}
                            />
                        </ShelfBook>
                    );
                });
            })}
        </group>
    );
};

export default function Bookshelf3DViewer({
    shelves,
    material,
    onMaterialChange,
    focusedShelf,
    onFocusedShelfChange,
    selectedBookId,
    onSelectBook,
    playInsert,
}: Bookshelf3DViewerProps) {
    // 화면을 떠날 때 보관한 책 이미지 비우기
    useEffect(() => disposeBookTextures, []);

    return (
        <div className={styles.wrap}>
            {/* onPointerMissed: 책도 판재도 아닌 빈 곳을 누르면 선택 해제 */}
            <Canvas
                camera={{ position: [47.5, 7, -12], fov: 13 }}
                dpr={[1, 3]}
                shadows
                frameloop="demand"
                onPointerMissed={() => onSelectBook(null)}
            >
                <ambientLight intensity={0.5} />
                {/* 그림자를 드리우는 조명 (책의 그림자가 오른쪽 빈 공간에 보이도록 왼쪽 위 앞에서 비춤) */}
                <directionalLight
                    position={[20, 9, 6]}
                    intensity={1.6}
                    castShadow
                    shadow-mapSize-width={2048}
                    shadow-mapSize-height={2048}
                    shadow-camera-left={-SHADOW_RANGE}
                    shadow-camera-right={SHADOW_RANGE}
                    shadow-camera-top={SHADOW_RANGE}
                    shadow-camera-bottom={-SHADOW_RANGE}
                />
                {/* 유광 재질에 비치는 주변 조명 (외부 이미지 없이 직접 구성) */}
                <Environment resolution={128}>
                    <color attach="background" args={["#dcdcdc"]} />
                    <Lightformer form="rect" intensity={5} position={[6, 6, -4]} scale={[8, 3, 1]} />
                    <Lightformer form="rect" intensity={3} position={[5, 0, 7]} scale={[2, 8, 1]} />
                </Environment>
                <Bookshelf
                    shelves={shelves}
                    material={materials[material]}
                    focusedShelf={focusedShelf}
                    selectedBookId={selectedBookId}
                    onSelectBook={onSelectBook}
                    playInsert={playInsert}
                />
                {/* 터치(드래그)로 회전 */}
                <OrbitControls
                    enablePan={false}
                    enableZoom={false}
                    minPolarAngle={Math.PI * 0.25}
                    maxPolarAngle={Math.PI * 0.6}
                />
            </Canvas>
            <div className={styles.viewTabs} role="group" aria-label="책장 재질">
                {materials.map((item, index) => (
                    <button
                        key={item.type}
                        type="button"
                        aria-pressed={index === material}
                        className={`${styles.viewTab} ${index === material ? styles.viewTabActive : ""}`}
                        onClick={() => onMaterialChange(index)}
                    >
                        {item.label}
                    </button>
                ))}
            </div>
            {/* 단이 여러 개면 한 단만 확대해서 볼 수 있는 버튼 표시 (위에서부터 1단) */}
            {shelves.length > 1 && (
                <div className={styles.shelfTabs} role="group" aria-label="확대할 단">
                    <button
                        type="button"
                        aria-pressed={focusedShelf === null}
                        className={`${styles.viewTab} ${focusedShelf === null ? styles.viewTabActive : ""}`}
                        onClick={() => onFocusedShelfChange(null)}
                    >
                        전체
                    </button>
                    {shelves.map((_, shelfIndex) => (
                        <button
                            key={shelfIndex}
                            type="button"
                            aria-pressed={shelfIndex === focusedShelf}
                            className={`${styles.viewTab} ${shelfIndex === focusedShelf ? styles.viewTabActive : ""}`}
                            onClick={() => onFocusedShelfChange(shelfIndex)}
                        >
                            {shelfIndex + 1}단
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
