export type GraphicBook = {
    x: number;
    width: number;
    height: number;
    color: string;
    // 제목과 장식의 색
    ink: string;
    title?: string;
    // 책등 장식 (lines: 위아래 가는 선, label: 제목 종이, band: 아래쪽 띠지)
    detail: "lines" | "label" | "band";
    // 설명이 나타날 때 함께 들어 올리는 책
    highlight?: string;
};
