import { bookshelfTestBooks } from "./bookshelfTestBooks";
import { READING_STATUS, UsersBookInfo } from "@/types/library";

// 지난 연도의 독서 통계를 볼 수 있도록 다 읽은 책으로 표시할 도서 (키: 도서 ID)
const PAST_READING_DATES: Record<string, { startedAt: string; finishedAt: string }> = {
    "372300": { startedAt: "2024-03-02", finishedAt: "2024-03-20" },
    "108887930": { startedAt: "2024-03-21", finishedAt: "2024-03-28" },
    "119423730": { startedAt: "2024-09-05", finishedAt: "2024-09-14" },
    "91283610": { startedAt: "2025-01-04", finishedAt: "2025-01-11" },
    "108672470": { startedAt: "2025-05-01", finishedAt: "2025-05-12" },
    "118285980": { startedAt: "2025-05-13", finishedAt: "2025-05-25" },
    "7526701": { startedAt: "2025-11-08", finishedAt: "2025-11-19" },
};

export function getDemoBooks(): UsersBookInfo[] {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const day = Math.min(today.getDate(), 20);
    const completedBooks = [
        { id: "176787", isbn13: "9788937460449", title: "데미안", totalPages: 239, size: { width: 132, height: 225, thickness: 10.88 }, monthsAgo: 0 },
        { id: "257435", isbn13: "9788937460586", title: "싯다르타", totalPages: 240, size: { width: 148, height: 210, thickness: 11.38 }, monthsAgo: 0 },
        { id: "17352", isbn13: "9788937460050", title: "동물농장", totalPages: 184, size: { width: 132, height: 225, thickness: 9.75 }, monthsAgo: 1 },
        { id: "2950700", isbn13: "9788937461798", title: "브람스를 좋아하세요...", totalPages: 160, size: { width: 132, height: 224, thickness: 9.52 }, monthsAgo: 2 },
        { id: "8759796", isbn13: "9788998441012", title: "모순", totalPages: 308, size: { width: 128, height: 188, thickness: 16.14 }, monthsAgo: 2 },
        { id: "44499829", isbn13: "9788937434488", title: "노르웨이의 숲", totalPages: 572, size: { width: 127, height: 188, thickness: 34.47 }, monthsAgo: 3 },
        { id: "3239082", isbn13: "9788970128337", title: "달리기를 말할 때 내가 하고 싶은 이야기", totalPages: 280, size: { width: 142, height: 200, thickness: 20.67 }, monthsAgo: 4 },
        { id: "25666436", isbn13: "9788972757719", title: "직업으로서의 소설가", totalPages: 336, size: { width: 136, height: 194, thickness: 22.47 }, monthsAgo: 4 },
        { id: "122090075", isbn13: "9788954699075", title: "도시와 그 불확실한 벽", totalPages: 768, size: { width: 128, height: 188, thickness: 41.36 }, monthsAgo: 5 },
    ];
    // size: 책 크기 (단위: mm, thickness는 책등 이미지 비율로 추정한 두께)
    // YES24 표지 이미지 URL
    const getCover = (id: string) => `https://image.yes24.com/goods/${id}/L`;
    const addedAt = Math.floor(new Date(year, month, 1).getTime() / 1000);

    return [
        ...completedBooks.map((book) => {
            // - 연초에도 올해 차트에 표시되도록 완독 월을 1월 이후로 설정
            const finishedMonth = Math.max(0, month - book.monthsAgo);
            const startedAt = new Date(year, finishedMonth, 1);

            return {
                id: book.id,
                isbn13: book.isbn13,
                addedAt: { _seconds: Math.floor(startedAt.getTime() / 1000), _nanoseconds: 0 },
                cover: getCover(book.id),
                finishedAt: new Date(year, finishedMonth, day).toISOString(),
                quotes: [],
                readPage: book.totalPages,
                startedAt: startedAt.toISOString(),
                status: READING_STATUS.finished,
                title: book.title,
                totalPages: book.totalPages,
                size: book.size,
                isThicknessEstimated: false,
            };
        }),
        {
            id: "197068949",
            isbn13: "9791141691370",
            addedAt: { _seconds: addedAt, _nanoseconds: 0 },
            cover: getCover("197068949"),
            finishedAt: "",
            quotes: [],
            readPage: 120,
            startedAt: new Date(year, month, 1).toISOString(),
            status: READING_STATUS.reading,
            title: "가호",
            totalPages: 376,
            size: { width: 128, height: 188, thickness: 23.97 },
            isThicknessEstimated: false,
        },
        {
            id: "197648352",
            isbn13: "9791167743350",
            addedAt: { _seconds: addedAt, _nanoseconds: 0 },
            cover: getCover("197648352"),
            finishedAt: "",
            quotes: [],
            readPage: 0,
            startedAt: "",
            status: READING_STATUS.wish,
            title: "서늘한 대화",
            totalPages: 432,
            size: { width: 140, height: 210, thickness: 19.95 },
            isThicknessEstimated: false,
        },
        // 책장 성능 확인용 도서
        ...bookshelfTestBooks.map((book) => {
            const pastReading = PAST_READING_DATES[book.id];

            return {
                id: book.id,
                isbn13: book.isbn13,
                addedAt: {
                    _seconds: pastReading ? Math.floor(new Date(pastReading.startedAt).getTime() / 1000) : addedAt,
                    _nanoseconds: 0,
                },
                cover: getCover(book.id),
                finishedAt: pastReading ? pastReading.finishedAt : "",
                quotes: [],
                readPage: pastReading ? book.totalPages : 0,
                startedAt: pastReading ? pastReading.startedAt : "",
                status: pastReading ? READING_STATUS.finished : READING_STATUS.wish,
                title: book.title,
                totalPages: book.totalPages,
                size: book.size,
                isThicknessEstimated: false,
            };
        }),
    ];
}
