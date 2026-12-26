"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Edges, Html, Line, OrbitControls } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import { Group, MathUtils } from "three";
import styles from "./bookImage.module.scss";

// hooks & utils
import { calculateCompareBookSize } from "@/utils/book/calculateCompareBookSize";

// components
import BookMesh, { disposeBookTextures } from "./bookMesh";
import CreditCardMesh, { CREDIT_CARD_SIZE } from "./creditCardMesh";
import { Arrangement, CompareBook, BookPlacement } from "@/types/bookViewer";
import { CompareSceneProps, CompareBook3DViewerProps, ShelfItemProps } from "@/types/props/bookViewer";

// 책 배치 방식 (띄우기: 살짝 떨어뜨려 세움, 붙이기: 딱 붙여 세움, 눕히기: 눕혀서 쌓음)
const arrangements: Arrangement[] = [
    { type: "apart", label: "띄우기" },
    { type: "together", label: "붙이기" },
    { type: "stacked", label: "눕히기" },
];

// 띄우기 배치에서 두 책 사이 간격
const BOOK_GAP = 0.6;

// 선반 크기 (가로, 두께)
const SHELF_WIDTH = 7;
const SHELF_THICKNESS = 0.16;

// 벽과 책 사이 간격
const WALL_GAP = 0.15;

// 책 옆에 세운 신용카드와 책 사이 간격, 책등 앞선에서 안쪽으로 들인 거리
const CARD_GAP = 0.5;
const CARD_INSET = 0.3;

// 선반 위에 놓인 책이나 신용카드 (배치가 바뀌면 목표 위치와 각도로 부드럽게 이동)
// - children은 눕힌 각도에 따라 함께 눕고, guide는 눕지 않음
const ShelfItem = ({ x, placement, guide, children }: ShelfItemProps) => {
    const positionRef = useRef<Group>(null);
    const layRef = useRef<Group>(null);
    const { invalidate } = useThree();

    // 처음에는 애니메이션 없이 목표 위치에 배치
    const [initialPlacement] = useState(placement);

    useEffect(() => {
        invalidate();
    }, [placement.y, placement.z, placement.layAngle, invalidate]);

    useFrame(() => {
        const position = positionRef.current?.position;
        const rotation = layRef.current?.rotation;
        if (!position || !rotation) return;

        const isMoving =
            Math.abs(position.y - placement.y) > 0.001 ||
            Math.abs(position.z - placement.z) > 0.001 ||
            Math.abs(rotation.x - placement.layAngle) > 0.001;

        if (isMoving) {
            position.y = MathUtils.lerp(position.y, placement.y, 0.1);
            position.z = MathUtils.lerp(position.z, placement.z, 0.1);
            rotation.x = MathUtils.lerp(rotation.x, placement.layAngle, 0.1);
            invalidate();
        } else {
            position.y = placement.y;
            position.z = placement.z;
            rotation.x = placement.layAngle;
        }
    });

    return (
        <group ref={positionRef} position={[x, initialPlacement.y, initialPlacement.z]}>
            <group ref={layRef} rotation={[initialPlacement.layAngle, 0, 0]}>
                {children}
            </group>
            {guide}
        </group>
    );
};

// 선반 아래에 표시하는 책 크기 라벨
const SizeLabel = ({ book, x, z }: { book: CompareBook; x: number; z: number }) => (
    <Html center position={[x, -1.35, z]} zIndexRange={[1, 0]} className={styles.sizeLabel}>
        <p>세로 {book.height}mm</p>
        <p>가로 {book.width}mm</p>
        <p>
            두께 약 {Math.round(book.thickness)}mm{book.sideCover === null && " (추정)"}
        </p>
        {book.sideCover === null && <p>책등은 임시 이미지</p>}
    </Html>
);

// 선반을 받치는 까치발
const ShelfBracket = ({ wallX, z }: { wallX: number; z: number }) => (
    <group position={[wallX, -SHELF_THICKNESS, z]}>
        <mesh position={[0.06, -0.55, 0]}>
            <boxGeometry args={[0.12, 1.1, 0.14]} />
            <meshStandardMaterial color="#3a3a3a" />
        </mesh>
        <mesh position={[0.8, -0.05, 0]}>
            <boxGeometry args={[1.6, 0.1, 0.14]} />
            <meshStandardMaterial color="#3a3a3a" />
        </mesh>
        <mesh position={[0.75, -0.57, 0]} rotation={[0, 0, -0.97]}>
            <boxGeometry args={[0.08, 1.68, 0.1]} />
            <meshStandardMaterial color="#3a3a3a" />
        </mesh>
    </group>
);

// 벽에 붙은 선반 (depth: 선반 앞뒤 깊이)
const WallShelf = ({ depth }: { depth: number }) => {
    const wallX = -depth / 2;

    return (
        <>
            {/* 벽 */}
            <mesh position={[wallX - 0.05, 0, 0]}>
                <boxGeometry args={[0.1, 60, 80]} />
                <meshBasicMaterial color="#ebe7e0" />
            </mesh>
            {/* 벽에 드리우는 그림자 */}
            <mesh receiveShadow rotation={[0, Math.PI / 2, 0]} position={[wallX + 0.01, 0, 0]}>
                <planeGeometry args={[80, 60]} />
                <shadowMaterial opacity={0.2} />
            </mesh>
            {/* 선반 */}
            <mesh position={[0, -SHELF_THICKNESS / 2, 0]}>
                <boxGeometry args={[depth, SHELF_THICKNESS, SHELF_WIDTH]} />
                <meshStandardMaterial color="#b5895a" />
                <Edges color="#7d5c38" />
            </mesh>
            <ShelfBracket wallX={wallX} z={SHELF_WIDTH / 2 - 1.2} />
            <ShelfBracket wallX={wallX} z={-SHELF_WIDTH / 2 + 1.2} />
        </>
    );
};

// 벽 선반 위에 두 책을 배치한 장면
const CompareScene = ({ book1, book2, arrangement, isCardVisible }: CompareSceneProps) => {
    const viewport = useThree((state) => state.viewport);

    // 두 책의 사이즈를 비교하여 화면에 표시하기 적절한 사이즈로 조정
    const [w1, h1, d1, w2, h2, d2] = calculateCompareBookSize({
        w1: book1.width,
        h1: book1.height,
        d1: book1.thickness,
        w2: book2.width,
        h2: book2.height,
        d2: book2.thickness,
    });
    const maxHeight = Math.max(h1, h2);

    // 선반 깊이는 폭이 넓은 책에 맞추고, 책은 벽 쪽에 붙여서 배치
    const shelfDepth = Math.max(w1, w2) + 0.4;
    const wallX = -shelfDepth / 2;

    const isStacked = arrangement.type === "stacked";

    // 배치 방식에 따른 두 책의 위치 (카메라 기준 +z가 화면 왼쪽)
    let placement1: BookPlacement;
    let placement2: BookPlacement;
    if (isStacked) {
        // 표지 면적이 큰 책을 아래에 두고 눕혀서 쌓기
        const isBook1Bottom = w1 * h1 >= w2 * h2;
        placement1 = { y: isBook1Bottom ? d1 / 2 : d2 + d1 / 2, z: 0, layAngle: Math.PI / 2 };
        placement2 = { y: isBook1Bottom ? d1 + d2 / 2 : d2 / 2, z: 0, layAngle: Math.PI / 2 };
    } else {
        const gap = arrangement.type === "apart" ? BOOK_GAP : 0;
        const totalWidth = d1 + gap + d2;
        placement1 = { y: h1 / 2, z: totalWidth / 2 - d1 / 2, layAngle: 0 };
        placement2 = { y: h2 / 2, z: -totalWidth / 2 + d2 / 2, layAngle: 0 };
    }

    // 신용카드는 두 책의 왼쪽에 세우고, 책을 눕히면 쌓은 책 위에 세움 (책과 같은 배율 적용)
    const cardScale = h1 / book1.height;
    const cardHeight = CREDIT_CARD_SIZE.long * cardScale;
    const cardPlacement: BookPlacement = isStacked
        ? { y: d1 + d2 + cardHeight / 2, z: 0, layAngle: 0 }
        : {
              y: cardHeight / 2,
              z: placement1.z + d1 / 2 + CARD_GAP + (CREDIT_CARD_SIZE.short * cardScale) / 2,
              layAngle: 0,
          };

    // 선반과 위아래 여백(버튼, 라벨)이 화면에 들어오도록 크기 조정
    const scale = Math.min(viewport.width / (SHELF_WIDTH + 1), viewport.height / (maxHeight + 4));

    // 세로 길이 차이 (세워서 배치했을 때 낮은 책 위에 표시)
    const heightDiff = Math.abs(book1.height - book2.height);
    const showHeightDiff = !isStacked && heightDiff > 0;
    const shorterHeight = Math.min(h1, h2);
    const heightDiffGuide = (
        <>
            <Line
                points={[
                    [0, shorterHeight / 2, 0],
                    [0, maxHeight - shorterHeight / 2, 0],
                ]}
                color="#3c85e4"
                lineWidth={2}
            />
            <Html
                center
                position={[0, maxHeight - shorterHeight / 2 + 0.45, 0]}
                zIndexRange={[1, 0]}
                className={styles.diffLabel}
            >
                세로 {heightDiff}mm 차이
            </Html>
        </>
    );

    return (
        <group scale={scale} position={[0, -scale * (maxHeight / 2 - 0.3), 0]}>
            <ShelfItem
                x={wallX + WALL_GAP + w1 / 2}
                placement={placement1}
                guide={showHeightDiff && h1 < h2 && heightDiffGuide}
            >
                {/* 책등이 정면(+x)을 향하도록 회전 */}
                <BookMesh
                    title={book1.title}
                    cover={book1.cover}
                    sideCover={book1.sideCover}
                    backCover={book1.backCover}
                    width={w1}
                    height={h1}
                    depth={d1}
                    rotation={[0, Math.PI / 2, 0]}
                />
            </ShelfItem>
            <ShelfItem
                x={wallX + WALL_GAP + w2 / 2}
                placement={placement2}
                guide={showHeightDiff && h2 < h1 && heightDiffGuide}
            >
                {/* 책등이 정면(+x)을 향하도록 회전 */}
                <BookMesh
                    title={book2.title}
                    cover={book2.cover}
                    sideCover={book2.sideCover}
                    backCover={book2.backCover}
                    width={w2}
                    height={h2}
                    depth={d2}
                    rotation={[0, Math.PI / 2, 0]}
                />
            </ShelfItem>

            {isCardVisible && (
                <ShelfItem x={wallX + WALL_GAP + Math.min(w1, w2) - CARD_INSET} placement={cardPlacement}>
                    <CreditCardMesh scale={cardScale} />
                </ShelfItem>
            )}

            {/* 높은 책의 윗선 */}
            {showHeightDiff && (
                <Line
                    points={[
                        [0, maxHeight, SHELF_WIDTH / 2],
                        [0, maxHeight, -SHELF_WIDTH / 2],
                    ]}
                    color="#777777"
                    lineWidth={1}
                    dashed
                    dashSize={0.15}
                    gapSize={0.1}
                />
            )}

            <WallShelf depth={shelfDepth} />

            <SizeLabel book={book1} x={shelfDepth / 2} z={SHELF_WIDTH / 4} />
            <SizeLabel book={book2} x={shelfDepth / 2} z={-SHELF_WIDTH / 4} />
        </group>
    );
};

export default function CompareBook3DViewer({ book1, book2 }: CompareBook3DViewerProps) {
    // 화면을 떠날 때 보관한 책 이미지 비우기
    useEffect(() => disposeBookTextures, []);

    const [arrangement, setArrangement] = useState(arrangements[0]);
    const [isCardVisible, setIsCardVisible] = useState(false);

    return (
        <div className={styles.wrap}>
            <Canvas camera={{ position: [44.7, 6, -21.6], fov: 13 }} dpr={[1, 3]} shadows frameloop="demand">
                <ambientLight intensity={1.8} />
                <directionalLight position={[20, 30, -10]} intensity={1.5} />
                <spotLight
                    position={[30, 3, 3]}
                    angle={0.2}
                    castShadow
                    shadow-mapSize-width={256}
                    shadow-mapSize-height={256}
                    shadow-radius={50}
                />
                <CompareScene
                    book1={book1}
                    book2={book2}
                    arrangement={arrangement}
                    isCardVisible={isCardVisible}
                />
                {/* 터치(드래그)로 회전, 벽 뒤로 넘어가지 않도록 각도 제한 */}
                <OrbitControls
                    enablePan={false}
                    enableZoom={false}
                    minPolarAngle={Math.PI * 0.3}
                    maxPolarAngle={Math.PI * 0.52}
                    minAzimuthAngle={Math.PI / 2 - 1.25}
                    maxAzimuthAngle={Math.PI / 2 + 1.25}
                />
            </Canvas>
            <div className={styles.compareControls}>
                <div className={styles.viewTabs} role="group" aria-label="책 배치 방식">
                    {arrangements.map((item) => (
                        <button
                            key={item.type}
                            type="button"
                            aria-pressed={item.type === arrangement.type}
                            className={`${styles.viewTab} ${item.type === arrangement.type ? styles.viewTabActive : ""}`}
                            onClick={() => setArrangement(item)}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
                <button
                    type="button"
                    aria-pressed={isCardVisible}
                    className={`${styles.cardToggle} ${isCardVisible ? styles.viewTabActive : ""}`}
                    onClick={() => setIsCardVisible(!isCardVisible)}
                >
                    신용카드
                </button>
            </div>
        </div>
    );
}
