// 독서 상태 - Firestore에도 이 한글 값으로 저장
export const READING_STATUS = {
    wish: "읽고 싶은 책",
    reading: "읽는 중인 책",
    finished: "읽은 책",
    stopped: "중단한 책",
} as const;

export type ReadingStatus = (typeof READING_STATUS)[keyof typeof READING_STATUS];

export interface UsersBookInfo {
    // YES24 상품번호 (itemId)
    id: string;
    isbn13: string | null;
    addedAt: {
        _seconds: number;
        _nanoseconds: number;
    };
    cover: string;
    finishedAt: string;
    quotes: string[];
    readPage: number;
    startedAt: string;
    status: ReadingStatus;
    title: string;
    totalPages: number;
    // 책 크기 (단위: mm, 알 수 없는 값은 null) - thickness는 책등 이미지 비율로 추정한 두께
    size: {
        width: number | null;
        height: number | null;
        thickness: number | null;
    };
}

export type CountByStatusType = {
    finished: number;
    wish: number;
    reading: number;
};

export type AddToLibraryInput = {
    itemId: string;
    isbn13: string | null;
    status: string;
    title: string;
    totalPages?: number;
    cover?: string;
    size: { width: number | null; height: number | null; thickness: number | null };
    startedAt: Date | null;
    finishedAt: Date | null;
    readPage: number;
};
