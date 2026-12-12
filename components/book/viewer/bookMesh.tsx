"use client";

import { useEffect, useState } from "react";
import { Texture, TextureLoader } from "three";

// public
import bookPageTextureImage from "@/public/bookImage/bookPageTexture.webp";
import backEmptyImage from "@/public/bookImage/backEmptyImage.webp";
import sideEmptyImage from "@/public/bookImage/sideEmptyImage.webp";

type BookMeshProps = {
    cover: string;
    sideCover: string;
    backCover: string;
    width: number;
    height: number;
    depth: number;
    rotation?: [number, number, number];
    // 어둡게 표시할지 여부 (다른 책을 강조할 때 사용)
    dimmed?: boolean;
    // 조명과 그림자의 영향을 받을지 여부 (기본: 이미지의 색을 그대로 표시)
    lit?: boolean;
    // 표지, 뒷면이 다른 책에 가려져 있는지 여부 (가려진 면은 이미지를 불러오지 않고 그리지도 않음)
    coverHidden?: boolean;
    backCoverHidden?: boolean;
};

// 비스듬히 본 면의 이미지가 뭉개지지 않도록 하는 비등방성 필터링 단계 (기기가 지원하는 최댓값으로 자동 제한됨)
export const TEXTURE_ANISOTROPY = 16;

// 책에 곱하는 색 (normal: 기본, dimmed: 어둡게 표시할 때)
// - 조명을 받는 책은 빛을 정면으로 받는 면이 원본 이미지 밝기와 비슷해지도록 조금 낮춤
const UNLIT_COLORS = { normal: "#ffffff", dimmed: "#8c8c8c" };
const LIT_COLORS = { normal: "#e1e1e1", dimmed: "#7d7d7d" };

const loader = new TextureLoader();

// 이미지를 텍스처로 불러오기 (불러오지 못하면 대체 이미지 사용)
function loadTexture(url: string, fallback: string): Promise<Texture> {
    return new Promise((resolve) => {
        const prepare = (texture: Texture) => {
            texture.anisotropy = TEXTURE_ANISOTROPY;
            resolve(texture);
        };
        loader.load(url, prepare, undefined, () => loader.load(fallback, prepare));
    });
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
}: BookMeshProps) {
    const coverUrl = coverHidden ? null : cover;
    const backCoverUrl = backCoverHidden ? null : backCover;

    const coverTexture = useFaceTexture(coverUrl, backEmptyImage.src);
    const backCoverTexture = useFaceTexture(backCoverUrl, backEmptyImage.src);
    const sideTexture = useFaceTexture(sideCover, sideEmptyImage.src);
    const [shared, setShared] = useState<{ paper: Texture; emptyCover: Texture } | null>(null);

    useEffect(() => {
        loadSharedTextures().then(setShared);
    }, []);

    // 모든 면에 공통으로 적용하는 재질 설정
    // - color: 다른 책이 강조될 때는 어둡게 표시
    // - toneMapped: 화면 전체에 적용되는 색 보정을 끄고 이미지의 색을 그대로 표시
    const colors = lit ? LIT_COLORS : UNLIT_COLORS;
    const materialProps = { color: dimmed ? colors.dimmed : colors.normal, toneMapped: false };

    // 조명과 그림자의 영향을 받는 재질, 받지 않는 재질
    const Material = lit ? "meshStandardMaterial" : "meshBasicMaterial";

    if (!sideTexture || !shared) {
        return null;
    }

    // 표지, 뒷면에 입힐 이미지
    // - 드러난 면: 불러온 이미지 (이미지가 준비될 때까지 빈 표지)
    // - 가려져 있고 불러온 적도 없는 면: null (그리지 않음)
    const coverMap = coverTexture ?? (coverUrl === null ? null : shared.emptyCover);
    const backCoverMap = backCoverTexture ?? (backCoverUrl === null ? null : shared.emptyCover);

    return (
        <group rotation={rotation}>
            <mesh castShadow receiveShadow={lit}>
                <boxGeometry args={[depth, height, width]} /> {/* 책 크기 */}
                {/* 앞면 */}
                <Material attach="material-0" map={coverMap} visible={coverMap !== null} {...materialProps} />
                {/* 뒷면 */}
                <Material attach="material-1" map={backCoverMap} visible={backCoverMap !== null} {...materialProps} />
                <Material attach="material-2" map={shared.paper} {...materialProps} /> {/* 윗면 */}
                <Material attach="material-3" map={shared.paper} {...materialProps} /> {/* 아랫면 */}
                <Material attach="material-4" map={sideTexture} {...materialProps} /> {/* 좌측 */}
                <Material attach="material-5" map={shared.paper} {...materialProps} /> {/* 우측 */}
            </mesh>
        </group>
    );
}
