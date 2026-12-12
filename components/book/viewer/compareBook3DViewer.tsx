"use client";

import Image from "next/image";
import { Canvas, useThree } from "@react-three/fiber";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { Mesh, MathUtils, Texture, TextureLoader } from "three";
import styles from "./bookImage.module.scss";

// public
import rotateIcon from "@/public/bookPage/rotate.svg";
import leftSideIcon from "@/public/bookPage/leftSide.webp";
import rightSideIcon from "@/public/bookPage/rightSide.webp";
import bookPageTextureImage from "@/public/bookImage/bookPageTexture.webp";
import backEmptyImage from "@/public/bookImage/backEmptyImage.webp";
import sideEmptyImage from "@/public/bookImage/sideEmptyImage.webp";

// hooks & utils
import { calculateCompareBookSize } from "@/utils/book/calculateCompareBookSize";
import type { Yes24ItemLookupType } from "@/app/api/books/yes24/lookup/route";

// components
import BookImageError from "./bookImageError";

type RotatingBookType = {
    rotationY: number;
    cover: string;
    sideCover: string;
    backCover: string;
    width: number;
    height: number;
    depth: number;
};

type CompareBook = Pick<Yes24ItemLookupType, "cover" | "sideCover" | "backCover" | "size">;

type CompareBook3DViewerProps = {
    book1: CompareBook;
    book2: CompareBook;
};

const RotatingBook = ({ rotationY, cover, sideCover, backCover, width, height, depth }: RotatingBookType) => {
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
        // 세로로 긴 이미지가 아니면 기본 옆면 이미지를 사용하고 비율은 null 반환
        const loadSideTexture = async (url: string): Promise<{ texture: Texture; spineRatio: number | null }> => {
            const texture = await loadTexture(url, sideEmptyImage.src);
            const image: HTMLImageElement | undefined = texture.image;
            if (image && image.width * 2 < image.height) {
                return { texture, spineRatio: image.width / image.height };
            }
            return { texture: await loader.loadAsync(sideEmptyImage.src), spineRatio: null };
        };

        const loadAllTextures = async () => {
            const [coverTexture, backCoverTexture, side, white] = await Promise.all([
                loadTexture(cover, backEmptyImage.src), // 앞면
                loadTexture(backCover, backEmptyImage.src), // 뒷면
                loadSideTexture(sideCover), // 좌측
                loader.loadAsync(bookPageTextureImage.src), // 흰색 텍스처 (기본)
            ]);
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
    }, [cover, backCover, sideCover]);

    useEffect(() => {
        textures.then((loadedTextures) => {
            setLoadedTextures(loadedTextures);
        });
    }, [textures]);

    if (!loadedTextures) {
        return null;
    }

    // YES24 두께 값은 실제보다 크게 들어오는 경우가 많아 옆면 이미지 비율로 두께 계산
    // 옆면 이미지가 없으면 YES24 두께 값(없으면 기본값) 사용
    const bookDepth = loadedTextures.spineRatio !== null ? height * loadedTextures.spineRatio : depth;

    return (
        <>
            <mesh ref={bookRef} position={[0, 0, 0]} castShadow>
                <boxGeometry args={[bookDepth, height, width]} /> {/* 책 크기 */}
                <meshBasicMaterial attach="material-0" map={loadedTextures.cover} /> {/* 앞면 */}
                <meshBasicMaterial attach="material-1" map={loadedTextures.backCover} /> {/* 뒷면 */}
                <meshBasicMaterial attach="material-2" map={loadedTextures.white} /> {/* 윗면 */}
                <meshBasicMaterial attach="material-3" map={loadedTextures.white} /> {/* 아랫면 */}
                <meshBasicMaterial attach="material-4" map={loadedTextures.left} /> {/* 좌측 */}
                <meshBasicMaterial attach="material-5" map={loadedTextures.white} /> {/* 우측 */}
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
        <planeGeometry args={[15, 20]} /> {/* 평면 크기 */}
        <shadowMaterial opacity={0.2} /> {/* 그림자 투명도 */}
    </mesh>
);

export default function CompareBook3DViewer({ book1, book2 }: CompareBook3DViewerProps) {
    const [rotationY, setRotationY] = useState(3);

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

    // 두 책의 실제 사이즈
    const { width: w1, height: h1, thickness: d1 } = book1.size;
    const { width: w2, height: h2, thickness: d2 } = book2.size;

    // 두 책의 너비, 높이중 하나라도 없다면 비교가 불가능하므로 null 반환
    if (w1 === null || w2 === null || h1 === null || h2 === null) return <BookImageError />;

    // 두 책의 사이즈를 비교하여 화면에 표시하기 적절한 사이즈로 조정
    const [cw1, ch1, cd1, cw2, ch2, cd2] = calculateCompareBookSize({ w1, h1, d1, w2, h2, d2 });

    return (
        <>
            <div className={styles.wrap}>
                <Canvas camera={{ position: [50, 0, 0], fov: 13 }} dpr={[1, 1.5]} shadows frameloop="demand">
                    <ambientLight intensity={0.5} />
                    <spotLight
                        position={[30, 3, 3]}
                        angle={0.2}
                        castShadow
                        shadow-mapSize-width={256}
                        shadow-mapSize-height={256}
                        shadow-radius={50}
                    />
                    <group position={[0, 2.6, 0]}>
                        <RotatingBook
                            rotationY={rotationY}
                            cover={book1.cover}
                            sideCover={book1.sideCover}
                            backCover={book1.backCover}
                            width={cw1}
                            height={ch1}
                            depth={cd1}
                        />
                    </group>
                    <group position={[0, -2.6, 0]}>
                        <RotatingBook
                            rotationY={rotationY}
                            cover={book2.cover}
                            sideCover={book2.sideCover}
                            backCover={book2.backCover}
                            width={cw2}
                            height={ch2}
                            depth={cd2}
                        />
                    </group>
                    <Plane />
                </Canvas>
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
            </div>
        </>
    );
}
