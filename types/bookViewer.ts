// 위에서 내려다본 책의 한 지점 (x: 두께 방향, z: 너비 방향)
export type OutlinePoint = { x: number; z: number };

// 책등의 세로줄 하나 (normalX, normalZ: 그 줄에서 면이 향하는 방향)
export type SpinePoint = OutlinePoint & { normalX: number; normalZ: number };

// 책등 이미지의 가로/세로 비율
// - undefined: 확인 중
// - null: 책등 이미지 없음
export type SpineRatio = number | null | undefined;

// 비교할 도서 (크기 단위: mm)
export type CompareBook = {
    title: string;
    cover: string;
    // 책등 이미지가 없으면 null (두께는 쪽수로 추정한 값)
    sideCover: string | null;
    backCover: string;
    width: number;
    height: number;
    thickness: number;
};

export type Arrangement = {
    type: "apart" | "together" | "stacked";
    label: string;
};

// 책의 목표 위치 (y, z: 책 중심 위치, layAngle: 눕힌 각도)
export type BookPlacement = {
    y: number;
    z: number;
    layAngle: number;
};

export type CalculateCompareBookSizeType = {
    w1: number;
    h1: number;
    d1: number | null;
    w2: number;
    h2: number;
    d2: number | null;
};

export type ShelvedBook = {
    width: number;
    height: number;
};

// 책의 표지, 뒷면이 드러나 있는지 여부
export type ExposedBookFaces = {
    cover: boolean;
    backCover: boolean;
};

export type NormalizeBookSizeType = {
    width: number | null;
    height: number | null;
    depth: number | null;
};
