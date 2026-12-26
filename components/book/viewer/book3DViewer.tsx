"use client";

import Image from "next/image";
import { Canvas, useThree } from "@react-three/fiber";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Mesh, MathUtils, Texture, TextureLoader } from "three";
import styles from "./bookImage.module.scss";
import { TEXTURE_ANISOTROPY } from "./bookMesh";
import { createBookGeometry } from "./bookGeometry";
import { createPlainSpineTexture } from "./plainSpineTexture";
import AddToLibraryPopup from "@/components/book/popup/addToLibraryPopup";
import { DEMO_WRITE_MESSAGE } from "@/lib/demo/demoUser";

// public
import rotateIcon from "@/public/bookPage/rotate.svg";
import leftSideIcon from "@/public/bookPage/leftSide.webp";
import rightSideIcon from "@/public/bookPage/rightSide.webp";
import bookPageTextureImage from "@/public/bookImage/bookPageTexture.webp";
import backEmptyImage from "@/public/bookImage/backEmptyImage.webp";
import sideEmptyImage from "@/public/bookImage/sideEmptyImage.webp";
import plusButtonIcon from "@/public/bookImage/plus.svg";
import compareButtonIcon from "@/public/bookImage/compare.webp";

// hooks & utils
import { useUserData } from "@/hooks/redux/useUserData";
import { useToast } from "@/hooks/redux/useToast";
import { normalizeBookSize } from "@/utils/book/normalizeBookSize";
import { estimateThicknessByPages } from "@/utils/book/spineThickness";
import { RotatingBookPropsType } from "@/types/props/bookViewer";
import { Yes24ItemLookupType } from "@/types/yes24";

const RotatingBook = ({
    title,
    rotationY,
    cover,
    sideCover,
    backCover,
    convertedWidth,
    convertedHeight,
    convertedDepth,
    onSpineChecked,
}: RotatingBookPropsType) => {
    const bookRef = useRef<Mesh>(null);
    const { invalidate } = useThree();

    const rotateAngle = [0, Math.PI * 0.5, Math.PI * 1, Math.PI * 0.2, Math.PI * 0.8, Math.PI * 1.3];

    useEffect(() => {
        invalidate();
    }, [rotationY]);

    useFrame(() => {
        if (bookRef.current) {
            const currentY = bookRef.current.rotation.y;
            const targetY = rotateAngle[rotationY];

            if (Math.abs(currentY - targetY) > 0.001) {
                bookRef.current.rotation.y = MathUtils.lerp(currentY, targetY, 0.1);
                invalidate();
            } else {
                bookRef.current.rotation.y = targetY;
            }
        }
    });

    const [loadedTextures, setLoadedTextures] = useState<{
        cover: Texture;
        backCover: Texture;
        left: Texture;
        white: Texture;
        spineRatio: number | null;
    } | null>(null);

    const textures = useMemo(() => {
        const loader = new TextureLoader();

        const loadTexture = (url: string, fallback: string): Promise<Texture> => {
            return new Promise((resolve) => {
                loader.load(
                    url,
                    (texture) => resolve(texture),
                    undefined,
                    () => resolve(loader.load(fallback))
                );
            });
        };

        // 옆면 텍스처와 옆면 이미지의 가로/세로 비율(spineRatio)을 반환
        // YES24는 옆면 이미지가 없으면 표지 비율의 대체 이미지를 내려주므로
        // 세로로 긴 이미지가 아니면 제목을 적은 단색 책등을 사용하고 비율은 null 반환
        const loadSideTexture = async (url: string): Promise<{ texture: Texture; spineRatio: number | null }> => {
            const texture = await loadTexture(url, sideEmptyImage.src);
            const image: HTMLImageElement | undefined = texture.image;
            if (image && image.width * 2 < image.height) {
                return { texture, spineRatio: image.width / image.height };
            }
            return { texture: createPlainSpineTexture(title, convertedDepth / convertedHeight), spineRatio: null };
        };

        const loadAllTextures = async () => {
            const [coverTexture, backCoverTexture, side, white] = await Promise.all([
                loadTexture(cover, backEmptyImage.src), // 앞면
                loadTexture(backCover, backEmptyImage.src), // 뒷면
                loadSideTexture(sideCover), // 좌측
                loader.loadAsync(bookPageTextureImage.src), // 흰색 텍스처 (기본)
            ]);
            [coverTexture, backCoverTexture, side.texture, white].forEach((texture) => {
                texture.anisotropy = TEXTURE_ANISOTROPY;
            });
            return {
                cover: coverTexture,
                backCover: backCoverTexture,
                left: side.texture,
                white,
                spineRatio: side.spineRatio,
            };
        };

        const texturesPromise = loadAllTextures();

        return texturesPromise;
    }, [cover, backCover, sideCover, title, convertedDepth, convertedHeight]);

    useEffect(() => {
        textures.then((loadedTextures) => {
            setLoadedTextures(loadedTextures);
            onSpineChecked(loadedTextures.spineRatio !== null);
        });
    }, [textures, onSpineChecked]);

    // YES24 두께 값은 실제보다 크게 들어오는 경우가 많아 옆면 이미지 비율로 두께 계산
    // 옆면 이미지가 없으면 쪽수로 추정한 두께(convertedDepth) 사용
    const spineRatio = loadedTextures ? loadedTextures.spineRatio : null;
    const bookDepth = spineRatio !== null ? convertedHeight * spineRatio : convertedDepth;

    // 책등 모서리가 둥근 책 도형 (책 크기가 바뀌거나 책이 사라질 때 비움)
    const geometry = useMemo(
        () => createBookGeometry(bookDepth, convertedHeight, convertedWidth),
        [bookDepth, convertedHeight, convertedWidth]
    );

    useEffect(() => {
        return () => geometry.dispose();
    }, [geometry]);

    if (!loadedTextures) {
        return null;
    }

    return (
        <>
            <mesh ref={bookRef} position={[0, 0, 0]} castShadow>
                <primitive object={geometry} attach="geometry" />
                {/* toneMapped={false}: 화면 전체에 적용되는 색 보정을 끄고 이미지의 색을 그대로 표시 */}
                <meshBasicMaterial attach="material-0" map={loadedTextures.cover} toneMapped={false} /> {/* 앞면 */}
                <meshBasicMaterial attach="material-1" map={loadedTextures.backCover} toneMapped={false} /> {/* 뒷면 */}
                <meshBasicMaterial attach="material-2" map={loadedTextures.white} toneMapped={false} /> {/* 윗면 */}
                <meshBasicMaterial attach="material-3" map={loadedTextures.white} toneMapped={false} /> {/* 아랫면 */}
                <meshBasicMaterial attach="material-4" map={loadedTextures.left} toneMapped={false} /> {/* 좌측 */}
                <meshBasicMaterial attach="material-5" map={loadedTextures.white} toneMapped={false} /> {/* 우측 */}
            </mesh>
        </>
    );
};

const Plane = () => (
    <mesh
        receiveShadow
        rotation={[0, 1.6, 0]}
        position={[-2, 0, 0]} // 평면 위치
    >
        <planeGeometry args={[10, 10]} /> {/* 평면 크기 */}
        <shadowMaterial opacity={0.2} /> {/* 그림자 투명도 */}
    </mesh>
);

export default function Book3DViewer({
    itemId,
    title,
    cover,
    sideCover,
    backCover,
    size,
    pages,
}: {
    itemId: string;
    title: string;
    cover: string;
    sideCover: string;
    backCover: string;
    size: Yes24ItemLookupType["size"];
    pages: number | null;
}) {
    const [rotationY, setRotationY] = useState(3);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    // 이미지를 확인하기 전에는 안내가 잠깐 나타나지 않도록 책등이 있는 것으로 봄
    const [hasSpineImage, setHasSpineImage] = useState(true);
    const router = useRouter();
    const { isLogin, isDemo } = useUserData();
    const { setToast } = useToast();

    const handleRotate = () => {
        switch (rotationY) {
            case 0:
                setRotationY(1);
                break;
            case 1:
                setRotationY(2);
                break;
            case 2:
                setRotationY(0);
                break;
            case 3:
                setRotationY(1);
                break;
            case 4:
                setRotationY(2);
                break;
            default:
                setRotationY(0);
                break;
        }
    };

    // 표시영역에 맞춰 책 사이즈 계산 (쪽수를 모르면 YES24 두께 값 사용)
    const [convertedWidth, convertedHeight, convertedDepth] = normalizeBookSize({
        width: size.width,
        height: size.height,
        depth: estimateThicknessByPages(pages) ?? size.thickness,
    });

    return (
        <>
            <div className={styles.wrap}>
                <Canvas camera={{ position: [24, 0, 0], fov: 13 }} dpr={[1, 3]} shadows frameloop="demand">
                    <ambientLight intensity={0.5} />
                    <spotLight
                        position={[20, 3, 3]}
                        angle={0.2}
                        castShadow
                        shadow-mapSize-width={256}
                        shadow-mapSize-height={256}
                        shadow-radius={50}
                    />
                    <RotatingBook
                        title={title}
                        rotationY={rotationY}
                        cover={cover}
                        sideCover={sideCover}
                        backCover={backCover}
                        convertedWidth={convertedWidth}
                        convertedHeight={convertedHeight}
                        convertedDepth={convertedDepth}
                        onSpineChecked={setHasSpineImage}
                    />
                    <Plane />
                </Canvas>
                {!hasSpineImage && (
                    <p className={styles.spineNotice}>책등 이미지가 없어 임시 책등으로 표시했어요</p>
                )}
                <button onClick={handleRotate} className={`${styles.btn} ${styles.rotateBtn}`}>
                    <Image src={rotateIcon} alt="rotate button" width={30} priority />
                </button>
                <button
                    onClick={() => {
                        setRotationY(3);
                    }}
                    className={`${styles.btn} ${styles.leftSideBtn}`}
                >
                    <Image src={leftSideIcon} alt="left side button" width={35} priority />
                </button>
                <button
                    onClick={() => {
                        setRotationY(4);
                    }}
                    className={`${styles.btn} ${styles.rightSideBtn}`}
                >
                    <Image src={rightSideIcon} alt="right side button" width={35} priority />
                </button>
                <button
                    className={`${styles.btn} ${styles.plusBtn}`}
                    onClick={() => {
                        if (!isLogin) setToast({ message: "로그인이 필요합니다", type: "error" });
                        else if (isDemo) setToast({ message: DEMO_WRITE_MESSAGE, type: "error" });
                        else setIsPopupOpen(true);
                    }}
                >
                    <Image src={plusButtonIcon} alt="add my library button" width={30} priority />
                </button>
                <button
                    className={`${styles.btn} ${styles.compareBtn}`}
                    onClick={() => {
                        router.push(`/book/compare/select?base=${itemId}`);
                    }}
                >
                    <Image src={compareButtonIcon} alt="add my library button" width={30} priority />
                </button>
            </div>
            {isPopupOpen && (
                <AddToLibraryPopup itemId={itemId} bookTitle={title} onClose={() => setIsPopupOpen(false)} />
            )}
        </>
    );
}
