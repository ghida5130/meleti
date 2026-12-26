"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { Group, Mesh, Texture, TextureLoader } from "three";
import { createBookGeometry } from "./bookGeometry";
import { createPlainSpineTexture } from "./plainSpineTexture";

// public
import bookPageTextureImage from "@/public/bookImage/bookPageTexture.webp";
import backEmptyImage from "@/public/bookImage/backEmptyImage.webp";
import sideEmptyImage from "@/public/bookImage/sideEmptyImage.webp";
import { BookMeshProps } from "@/types/props/bookViewer";

// 비스듬히 본 면의 이미지가 뭉개지지 않도록 하는 비등방성 필터링 단계 (기기가 지원하는 최댓값으로 자동 제한됨)
export const TEXTURE_ANISOTROPY = 16;

// 책에 곱하는 색 (normal: 기본, dimmed: 어둡게 표시할 때)
// - 조명을 받는 책은 빛을 정면으로 받는 면이 원본 이미지 밝기와 비슷해지도록 조금 낮춤
const UNLIT_COLORS = { normal: "#ffffff", dimmed: "#8c8c8c" };
const LIT_COLORS = { normal: "#e1e1e1", dimmed: "#7d7d7d" };

// 책이 책장에 꽂히는 움직임
// - INSERT_DURATION: 한 권이 꽂히는 데 걸리는 시간 (단위: 초)
// - INSERT_TILT: 꽂히기 시작할 때 책 위쪽이 앞으로 기운 각도 (단위: 라디안)
// - INSERT_FADE_RATIO: 꽂히는 시간 중 책이 서서히 나타나는 구간의 비율
// - EDGE_FACE_HOLD: 다 꽂힌 뒤에도 가려진 면을 계속 그리는 시간 (단위: 초, 옆 책이 꽂혀 그 면을 가릴 때까지)
const INSERT_DURATION = 0.45;
const INSERT_TILT = 0.2;
const INSERT_FADE_RATIO = 0.3;
const EDGE_FACE_HOLD = 0.5;

// 책등 이미지에서 표지, 뒷면과 맞닿은 쪽 끝의 가로 위치 (0: 왼쪽 끝, 1: 오른쪽 끝, 테두리를 피해 조금 안쪽)
const SPINE_EDGES = { cover: 0.97, backCover: 0.03 };

// 한 권이 꽂히기 시작한 뒤 다음 책이 꽂히기 시작하기까지의 간격 (단위: 초)
// - 이미지를 그래픽 장치에 올리는 작업이 한 프레임에 몰려 화면이 멈추지 않도록 나누는 역할도 함
const INSERT_INTERVAL = 0.03;

// 마지막으로 책이 꽂히기 시작한 시각 (단위: 초)
let lastInsertTime = 0;

// 지금 책이 꽂히기 시작해도 되는지 확인 (되면 차례를 사용)
function takeInsertTurn(): boolean {
    const now = performance.now() / 1000;
    if (now - lastInsertTime < INSERT_INTERVAL) return false;

    lastInsertTime = now;
    return true;
}

// 책등 이미지의 한쪽 끝 세로줄을 면 전체에 늘려서 입히는 텍스처
// - 이미 올려 둔 책등 이미지를 함께 쓰므로 이미지를 새로 올리지 않음
function createSpineEdgeTexture(sideTexture: Texture, edge: number): Texture {
    const texture = sideTexture.clone();
    texture.repeat.set(0, 1);
    texture.offset.set(edge, 0);
    texture.needsUpdate = true;
    return texture;
}

const loader = new TextureLoader();

// 한 번 불러온 책 이미지 (이미지 주소별로 보관)
// - 책이 화면에서 사라졌다가 다시 나타날 때 이미지를 다시 받거나 그래픽 장치에 다시 올리지 않도록 함
const bookTextures = new Map<string, Promise<Texture>>();

// 이미지를 텍스처로 불러오기 (불러온 적이 있으면 보관한 텍스처 사용, 불러오지 못하면 대체 이미지 사용)
function loadTexture(url: string, fallback: string): Promise<Texture> {
    const loadedTexture = bookTextures.get(url);
    if (loadedTexture) return loadedTexture;

    const texture = new Promise<Texture>((resolve) => {
        const prepare = (texture: Texture) => {
            texture.anisotropy = TEXTURE_ANISOTROPY;
            resolve(texture);
        };
        loader.load(url, prepare, undefined, () => loader.load(fallback, prepare));
    });
    bookTextures.set(url, texture);
    return texture;
}

// 보관한 책 이미지를 모두 비우기 (책을 표시하던 화면을 떠날 때 호출)
export function disposeBookTextures() {
    bookTextures.forEach((texture) => {
        texture.then((loadedTexture) => loadedTexture.dispose());
    });
    bookTextures.clear();
}

// 모든 책이 함께 쓰는 텍스처 (처음 필요할 때 한 번만 불러옴)
// - paper: 종이가 보이는 면 (윗면, 아랫면, 책등 반대쪽)
// - emptyCover: 이미지를 아직 불러오지 못한 표지, 뒷면
let sharedTextures: Promise<{ paper: Texture; emptyCover: Texture }> | null = null;

function loadSharedTextures() {
    if (!sharedTextures) {
        sharedTextures = Promise.all([
            loader.loadAsync(bookPageTextureImage.src),
            loader.loadAsync(backEmptyImage.src),
        ]).then(([paper, emptyCover]) => {
            paper.anisotropy = TEXTURE_ANISOTROPY;
            emptyCover.anisotropy = TEXTURE_ANISOTROPY;
            return { paper, emptyCover };
        });
    }
    return sharedTextures;
}

// 책의 한 면에 입힐 이미지 불러오기
// - url이 null이면 불러오지 않고, 한 번 불러온 이미지는 url이 다시 null이 되어도 유지
function useFaceTexture(url: string | null, fallback: string): Texture | null {
    const [texture, setTexture] = useState<Texture | null>(null);

    useEffect(() => {
        if (url === null) return;

        let isCanceled = false;
        loadTexture(url, fallback).then((loadedTexture) => {
            if (!isCanceled) setTexture(loadedTexture);
        });

        return () => {
            isCanceled = true;
        };
    }, [url, fallback]);

    return texture;
}

// 표지, 책등, 뒷면 이미지를 입힌 책 (Canvas 안에서 사용)
// - 회전하지 않은 상태에서 표지가 +x, 책등이 +z 방향을 향함
export default function BookMesh({
    title,
    cover,
    sideCover,
    backCover,
    width,
    height,
    depth,
    rotation,
    dimmed,
    lit,
    coverHidden,
    backCoverHidden,
    playInsert = false,
}: BookMeshProps) {
    const coverUrl = coverHidden ? null : cover;
    const backCoverUrl = backCoverHidden ? null : backCover;

    const coverTexture = useFaceTexture(coverUrl, backEmptyImage.src);
    const backCoverTexture = useFaceTexture(backCoverUrl, backEmptyImage.src);
    const sideImageTexture = useFaceTexture(sideCover, sideEmptyImage.src);

    // 책등 이미지가 없는 책은 제목을 적은 단색 책등 사용
    const plainSpineTexture = useMemo(() => {
        if (sideCover !== null) return null;

        const texture = createPlainSpineTexture(title, depth / height);
        texture.anisotropy = TEXTURE_ANISOTROPY;
        return texture;
    }, [sideCover, title, depth, height]);

    useEffect(() => {
        return () => plainSpineTexture?.dispose();
    }, [plainSpineTexture]);

    const sideTexture = plainSpineTexture ?? sideImageTexture;
    const [shared, setShared] = useState<{ paper: Texture; emptyCover: Texture } | null>(null);
    // 이미지를 입힌 책을 표시하기 시작했는지, 책장에 꽂히는 움직임이 끝났는지 여부
    const [isRevealed, setIsRevealed] = useState(false);
    const [isInserted, setIsInserted] = useState(!playInsert);
    const motionRef = useRef<Group>(null);
    const meshRef = useRef<Mesh>(null);
    const insertTimeRef = useRef(0);
    const invalidate = useThree((state) => state.invalidate);

    useEffect(() => {
        loadSharedTextures().then(setShared);
    }, []);

    // 책등 모서리가 둥근 책 도형 (책 크기가 바뀌거나 책이 사라질 때 비움)
    const geometry = useMemo(() => createBookGeometry(depth, height, width), [depth, height, width]);

    useEffect(() => {
        return () => geometry.dispose();
    }, [geometry]);

    // 꽂히는 동안 가려진 표지, 뒷면에 입히는 텍스처 (그 면과 맞닿은 책등 끝의 색으로 채움)
    const spineEdgeTextures = useMemo(() => {
        if (isInserted || !sideTexture) return null;

        return {
            cover: createSpineEdgeTexture(sideTexture, SPINE_EDGES.cover),
            backCover: createSpineEdgeTexture(sideTexture, SPINE_EDGES.backCover),
        };
    }, [isInserted, sideTexture]);

    useEffect(() => {
        return () => {
            spineEdgeTextures?.cover.dispose();
            spineEdgeTextures?.backCover.dispose();
        };
    }, [spineEdgeTextures]);

    // 지금 필요한 이미지가 모두 준비되었는지 여부
    const isCoverReady = coverUrl === null || coverTexture !== null;
    const isBackCoverReady = backCoverUrl === null || backCoverTexture !== null;
    const isReady = sideTexture !== null && shared !== null && isCoverReady && isBackCoverReady;

    // 처음에는 필요한 이미지가 모두 준비된 뒤에 책을 표시
    // - 꽂히는 책은 차례를 기다려야 하므로 화면을 다시 그려 차례를 확인
    useEffect(() => {
        if (!isReady) return;

        if (playInsert) {
            invalidate();
        } else {
            setIsRevealed(true);
        }
    }, [isReady, playInsert, invalidate]);

    // 꽂히는 책은 차례가 오면 표시하고, 이어서 꽂히는 움직임을 재생
    useFrame((_, delta) => {
        if (!isReady || isInserted) return;
        invalidate();

        if (!isRevealed) {
            if (takeInsertTurn()) setIsRevealed(true);
            return;
        }

        const motion = motionRef.current;
        const materials = meshRef.current?.material;
        if (!motion || !Array.isArray(materials)) return;

        // 화면이 오래 멈춰 있다가 다시 그려질 때 한 번에 끝나지 않도록 한 프레임의 진행량을 제한
        insertTimeRef.current += Math.min(delta, 0.05);
        const progress = Math.min(insertTimeRef.current / INSERT_DURATION, 1);

        // 남은 움직임의 비율 (처음에는 빠르게, 끝에서는 천천히 줄어듦)
        const remaining = (1 - progress) ** 3;
        const tilt = INSERT_TILT * remaining;

        // 책 너비만큼 앞에서 시작해 제자리로 들어감 (기울어진 책이 바닥을 파고들지 않도록 기운 만큼 들어 올림)
        motion.position.set(0, (width / 2) * Math.sin(tilt), width * remaining);
        motion.rotation.x = tilt;

        const opacity = Math.min(progress / INSERT_FADE_RATIO, 1);
        materials.forEach((material) => {
            material.opacity = opacity;
        });

        if (insertTimeRef.current >= INSERT_DURATION + EDGE_FACE_HOLD) setIsInserted(true);
    });

    // 모든 면에 공통으로 적용하는 재질 설정
    // - color: 다른 책이 강조될 때는 어둡게 표시
    // - toneMapped: 화면 전체에 적용되는 색 보정을 끄고 이미지의 색을 그대로 표시
    // - transparent, opacity: 꽂히는 동안에만 투명하게 표시 (opacity는 프레임마다 직접 변경)
    const colors = lit ? LIT_COLORS : UNLIT_COLORS;
    const materialProps = {
        color: dimmed ? colors.dimmed : colors.normal,
        toneMapped: false,
        transparent: !isInserted,
        opacity: isInserted ? 1 : 0,
    };

    // 조명과 그림자의 영향을 받는 재질, 받지 않는 재질
    const Material = lit ? "meshStandardMaterial" : "meshBasicMaterial";

    if (!isRevealed || !sideTexture || !shared) {
        return null;
    }

    // 표지, 뒷면에 입힐 이미지
    // - 드러난 면: 불러온 이미지 (표시된 뒤에 드러난 면은 이미지가 준비될 때까지 빈 표지)
    // - 가려져 있고 불러온 적도 없는 면: 꽂히는 동안에는 책등 끝의 색, 그 뒤에는 null (그리지 않음)
    const hiddenCoverMap = spineEdgeTextures ? spineEdgeTextures.cover : null;
    const hiddenBackCoverMap = spineEdgeTextures ? spineEdgeTextures.backCover : null;
    const coverMap = coverTexture ?? (coverUrl === null ? hiddenCoverMap : shared.emptyCover);
    const backCoverMap = backCoverTexture ?? (backCoverUrl === null ? hiddenBackCoverMap : shared.emptyCover);

    return (
        <group rotation={rotation}>
            {/* 꽂히는 움직임을 적용하는 그룹 */}
            <group ref={motionRef}>
                <mesh ref={meshRef} castShadow receiveShadow={lit}>
                    <primitive object={geometry} attach="geometry" />
                    {/* 앞면 */}
                    <Material attach="material-0" map={coverMap} visible={coverMap !== null} {...materialProps} />
                    {/* 뒷면 */}
                    <Material
                        attach="material-1"
                        map={backCoverMap}
                        visible={backCoverMap !== null}
                        {...materialProps}
                    />
                    <Material attach="material-2" map={shared.paper} {...materialProps} /> {/* 윗면 */}
                    <Material attach="material-3" map={shared.paper} {...materialProps} /> {/* 아랫면 */}
                    <Material attach="material-4" map={sideTexture} {...materialProps} /> {/* 좌측 */}
                    <Material attach="material-5" map={shared.paper} {...materialProps} /> {/* 우측 */}
                </mesh>
            </group>
        </group>
    );
}
