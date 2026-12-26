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
    finishedAt: string | null;
    quotes: string[];
    readPage: number;
    startedAt: string | null;
    status: ReadingStatus;
    title: string;
    totalPages: number;
    // 책 크기 (단위: mm, 알 수 없는 값은 null) - thickness는 책등 이미지 비율로 추정한 두께
    size: {
        width: number | null;
        height: number | null;
        thickness: number | null;
    };
    // 책등 이미지가 없어 두께를 쪽수로 추정했는지 여부 (저장하지 않고 조회할 때 계산)
    isThicknessEstimated: boolean;
}

export type CountByStatusType = {
    finished: number;
    wish: number;
    reading: number;
};

// 사용자가 입력하는 독서 기록
export interface ReadingRecord {
    status: ReadingStatus;
    // ISO 문자열 (입력하지 않았거나 모르면 null)
    startedAt: string | null;
    finishedAt: string | null;
    readPage: number;
}

// 서재에 책 추가 요청 - 제목, 쪽수, 크기는 서버가 상품번호로 조회
export interface AddToLibraryInput extends ReadingRecord {
    itemId: string;
    // 책등 이미지의 가로/세로 비율 (책등 이미지가 없으면 null)
    spineRatio: number | null;
}

// 다 읽은 책의 월별 권수 (month 예: "2026.01", 다 읽은 책이 없는 달은 포함하지 않음)
export interface MonthlyStats {
    currentYear: number;
    data: { month: string; count: number }[];
}
