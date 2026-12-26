import { BookshelfMaterial, BookshelfBook } from "@/types/bookshelf";
import { CanvasTexture } from "three";
import { ThreeEvent } from "@react-three/fiber";
import { ReactNode } from "react";

export type BoardProps = {
    size: [number, number, number];
    position: [number, number, number];
    material: BookshelfMaterial;
    woodTexture: CanvasTexture;
};

export type ShelfBookProps = {
    // 책장에 꽂혀 있을 때의 위치
    position: [number, number, number];
    isSelected: boolean;
    onClick: (event: ThreeEvent<MouseEvent>) => void;
    children: ReactNode;
};

export type BookshelfProps = {
    shelves: BookshelfBook[][];
    material: BookshelfMaterial;
    focusedShelf: number | null;
    selectedBookId: string | null;
    onSelectBook: (itemId: string | null) => void;
    playInsert: boolean;
};

export type Bookshelf3DViewerProps = {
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
