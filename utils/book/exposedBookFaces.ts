type ShelvedBook = {
    width: number;
    height: number;
};

// 책의 표지, 뒷면이 드러나 있는지 여부
export type ExposedBookFaces = {
    cover: boolean;
    backCover: boolean;
};

// 옆 책이 이 책의 면을 다 가리지 못하는지 판단 (옆에 책이 없거나, 옆 책이 더 낮거나 좁은 경우)
function isExposedBeside(book: ShelvedBook, neighbor: ShelvedBook | undefined): boolean {
    return !neighbor || neighbor.height < book.height || neighbor.width < book.width;
}

/**
 * 한 단에 꽂힌 책마다 표지, 뒷면이 옆 책에 가려지지 않고 드러나 있는지 판단하여 반환
 * - 책은 왼쪽부터 뒤판에 붙여 꽂으며, 표지는 오른쪽 책을 / 뒷면은 왼쪽 책을 마주봄
 * - 꽂힌 위치와 크기만으로 판단 (보는 각도, 책장 재질은 고려하지 않음)
 *
 * @param books 한 단에 왼쪽부터 꽂힌 순서대로 나열한 책 (단위: mm)
 * @returns 책마다 드러난 면 (books와 같은 순서)
 */
export function getExposedBookFaces(books: ShelvedBook[]): ExposedBookFaces[] {
    return books.map((book, index) => ({
        cover: isExposedBeside(book, books[index + 1]),
        backCover: isExposedBeside(book, books[index - 1]),
    }));
}
