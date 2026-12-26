export interface BookshelfData {
    // 책장 재질 (0: 나무, 1: 흰색, 2: 투명)
    material: number;
    // 위에서부터 1단, 2단, 3단 / books: 왼쪽부터 꽂힌 순서대로의 YES24 상품번호 (itemId)
    shelves: { books: string[] }[];
}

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

export type BookshelfMaterial = {
    type: "wood" | "white" | "transparent";
    label: string;
};
