import { READING_STATUS, ReadingRecord } from "@/types/library";

function isDateOrNull(value: unknown): boolean {
    return value === null || (typeof value === "string" && !Number.isNaN(new Date(value).getTime()));
}

// 요청으로 받은 독서 기록의 형식 검사
export function isReadingRecord(value: unknown): value is ReadingRecord {
    if (!value || typeof value !== "object") return false;
    const { status, startedAt, finishedAt, readPage } = value as Record<string, unknown>;

    return (
        Object.values<unknown>(READING_STATUS).includes(status) &&
        isDateOrNull(startedAt) &&
        isDateOrNull(finishedAt) &&
        typeof readPage === "number" &&
        Number.isInteger(readPage) &&
        readPage >= 0
    );
}

// 독서 상태에 필요한 값만 남김 - 읽은 책은 전체 쪽수를 읽은 것으로 저장
export function normalizeReadingRecord(record: ReadingRecord, totalPages: number): ReadingRecord {
    const { status, startedAt, finishedAt, readPage } = record;

    switch (status) {
        case READING_STATUS.wish:
            return { status, startedAt: null, finishedAt: null, readPage: 0 };
        case READING_STATUS.finished:
            return { status, startedAt, finishedAt, readPage: totalPages };
        default:
            return { status, startedAt, finishedAt: null, readPage };
    }
}

// 저장할 수 없는 기록이면 그 이유를 반환 (totalPages가 0이면 전체 쪽수를 모르는 책)
export function getReadingRecordError(record: ReadingRecord, totalPages: number): string | null {
    const { startedAt, finishedAt, readPage } = record;

    if (startedAt && finishedAt && new Date(startedAt) > new Date(finishedAt)) {
        return "시작한 날짜가 다 읽은 날짜보다 늦습니다";
    }
    if (totalPages > 0 && readPage > totalPages) return `읽은 쪽수는 ${totalPages}쪽까지 입력할 수 있습니다`;
    return null;
}
