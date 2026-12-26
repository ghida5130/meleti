import { Yes24ItemLookupType } from "@/types/yes24";
import { ReadingRecord } from "@/types/library";

export type BookCompareProps = {
    book1: Yes24ItemLookupType;
    book2: Yes24ItemLookupType;
};

export interface BookCarouselSectionProps {
    title: string;
    // YES24 목록 종류 (bestseller, newproductAttention, bestsellerSteady)
    type: string;
    // YES24 분야 번호 (없으면 국내도서 전체)
    categoryId?: string;
}

export interface CategoryChipsProps {
    // 선택된 분야 번호
    selectedId?: string;
    // 검색어 - 있으면 분야를 바꿔도 검색어가 유지되고 "전체"가 함께 표시됨
    query?: string;
}

export type BookInfoProps = {
    book1: Yes24ItemLookupType;
    book2: Yes24ItemLookupType;
    // 책등 이미지로 추정한 두께 (단위: mm)
    thickness1: number | null;
    thickness2: number | null;
};

export type CompareRowProps = {
    label: string;
    values: [number | null, number | null];
    unit: string;
    prefix?: string;
};

export interface RelatedBooksProps {
    itemId: string;
    // YES24 저자 표기 (예: "무라카미 하루키 저/홍은주 역")
    author: string;
    // YES24 분야 이름 (예: "국내도서-소설/시/희곡")
    goodsSortNm: string;
}

export interface AddToLibraryPopupProps {
    itemId: string;
    bookTitle: string;
    onClose: () => void;
}

export interface PlaceOnBookshelfButtonProps {
    itemId: string;
    bookTitle: string;
    size: Yes24ItemLookupType["size"];
    pages: number | null;
}

export interface PlaceOnBookshelfPopupProps {
    itemId: string;
    bookTitle: string;
    spineRatio: number | null;
    // 책의 두께 (단위: mm)
    thickness: number;
    onClose: () => void;
}

export interface ReadingRecordPopupProps {
    heading: string;
    bookTitle: string;
    // 수정할 기록 (새로 추가할 때는 없음)
    initialRecord?: ReadingRecord;
    submitLabel: string;
    isPending: boolean;
    onSubmit: (record: ReadingRecord) => void;
    onClose: () => void;
}

export interface DateFieldProps {
    id: string;
    label: string;
    date: Date | null;
    onChange: (date: Date | null) => void;
}
