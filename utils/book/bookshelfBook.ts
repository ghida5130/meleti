import { BookshelfBook } from "@/types/bookshelf";
import { UsersBookInfo } from "@/types/library";
import { getSpineImageUrl } from "./spineThickness";

// 서재 도서를 3D 책장에 꽂을 도서 정보로 변환
// - 크기를 알 수 없는 책은 꽂을 수 없으므로 null 반환
// - 책등, 뒷면 이미지는 YES24 상품번호로 만든 URL 사용
export function toBookshelfBook(book: UsersBookInfo): BookshelfBook | null {
    const { width, height, thickness } = book.size;
    if (width === null || height === null || thickness === null) return null;

    return {
        itemId: book.id,
        title: book.title,
        cover: book.cover,
        sideCover: book.isThicknessEstimated ? null : getSpineImageUrl(book.id),
        backCover: `https://image.yes24.com/goods/${book.id}/BACK/L`,
        width,
        height,
        thickness,
    };
}

// 두께를 화면에 표시할 문구로 변환 (소수점까지 계산한 값이므로 1mm 단위로 반올림)
export function formatThickness({ size, isThicknessEstimated }: UsersBookInfo): string {
    if (size.thickness === null) return "두께 -";
    return `두께 약 ${Math.round(size.thickness)}mm${isThicknessEstimated ? " (추정)" : ""}`;
}
