import { Arrangement, CompareBook, BookPlacement } from "@/types/bookViewer";
import { ReactNode } from "react";

export type CompareBook3DViewerProps = {
    book1: CompareBook;
    book2: CompareBook;
};

export type CompareSceneProps = CompareBook3DViewerProps & {
    arrangement: Arrangement;
    isCardVisible: boolean;
};

export type ShelfItemProps = {
    x: number;
    placement: BookPlacement;
    guide?: ReactNode;
    children: ReactNode;
};

export type RotatingBookPropsType = {
    title: string;
    rotationY: number;
    cover: string;
    sideCover: string;
    backCover: string;
    convertedWidth: number;
    convertedHeight: number;
    convertedDepth: number;
    // 책등 이미지를 확인한 뒤 호출 (이미지가 없어 임시 책등을 사용하면 false)
    onSpineChecked: (hasSpineImage: boolean) => void;
};

export type BookMeshProps = {
    title: string;
    cover: string;
    // 책등 이미지가 없으면 null (제목을 적은 단색 책등으로 표시)
    sideCover: string | null;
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
    // 한 권씩 차례로 책장에 비스듬히 들어와 꽂히는 움직임을 재생할지 여부 (기본: 이미지가 준비되는 대로 바로 표시)
    playInsert?: boolean;
};
