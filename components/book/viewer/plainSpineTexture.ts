import { CanvasTexture } from "three";

// 책등 색 (제목에 따라 하나를 골라 같은 책은 항상 같은 색으로 표시)
const SPINE_COLORS = ["#5b6b7a", "#8a5a44", "#4f6b57", "#7a4b57", "#8b7a4a", "#5c5470"];
const TITLE_COLOR = "#f5f1ea";

const CANVAS_HEIGHT = 1024;
// 제목이 책등 세로 길이에서 차지할 수 있는 최대 비율
const MAX_TITLE_RATIO = 0.8;

// 책등 이미지가 없는 책에 입힐 단색 책등 (제목을 위에서 아래로 적음)
// - aspect: 책등의 가로/세로 비율
export function createPlainSpineTexture(title: string, aspect: number): CanvasTexture {
    const canvas = document.createElement("canvas");
    canvas.height = CANVAS_HEIGHT;
    canvas.width = Math.max(1, Math.round(CANVAS_HEIGHT * aspect));
    const context = canvas.getContext("2d");

    if (context) {
        const colorIndex = Array.from(title).reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % SPINE_COLORS.length;
        context.fillStyle = SPINE_COLORS[colorIndex];
        context.fillRect(0, 0, canvas.width, canvas.height);

        const fontSize = Math.min(canvas.width * 0.5, 56);
        context.font = `600 ${fontSize}px ${getComputedStyle(document.body).fontFamily}`;
        context.fillStyle = TITLE_COLOR;
        context.textAlign = "center";
        context.textBaseline = "middle";

        // 책등보다 긴 제목은 뒤를 줄임
        const maxLength = CANVAS_HEIGHT * MAX_TITLE_RATIO;
        let text = title;
        while (text.length > 1 && context.measureText(`${text}…`).width > maxLength) text = text.slice(0, -1);
        if (text !== title) text = `${text.trimEnd()}…`;

        context.translate(canvas.width / 2, CANVAS_HEIGHT / 2);
        context.rotate(Math.PI / 2);
        context.fillText(text, 0, 0);
    }

    return new CanvasTexture(canvas);
}
