import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth/session";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { fetchYes24Book, isYes24ItemId } from "@/lib/api/fetchYes24Book";
import { addLibraryBook, getLibraryBooks } from "@/lib/library/library";
import { getReadingRecordError, isReadingRecord, normalizeReadingRecord } from "@/lib/library/readingRecord";
import { getDemoBooks } from "@/lib/demo/books";

// 책등 비율 검사 - 책등은 세로가 가로의 두 배보다 긴 이미지만 해당 (loadSpineRatio와 같은 기준)
function isSpineRatio(value: unknown): value is number | null {
    return value === null || (typeof value === "number" && value > 0 && value < 0.5);
}

// 사용자 서재 목록 조회
// - req: 세션 쿠키
// res: 사용자 서재 목록
export async function GET(req: NextRequest) {
    try {
        const result = await verifySession(req);
        if (result instanceof Response) return result;
        if (result.isDemo) return NextResponse.json(getDemoBooks(), { headers: { "Cache-Control": "no-store" } });
        const books = await getLibraryBooks(result.uid);
        return NextResponse.json(books, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        console.error("사용자 서재 정보 불러오기 실패", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// 서재에 책 추가
// req: 상품번호, 책등 비율, 독서 기록 (AddToLibraryInput)
// - 제목, 쪽수, 크기는 브라우저가 보낸 값을 믿지 않고 서버가 YES24에서 조회 (하루 동안 보관된 값 사용)
export async function POST(req: NextRequest) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const result = await verifySession(req, true);
        if (result instanceof Response) return result;

        const { itemId, spineRatio, ...input } = await req.json();
        if (!isYes24ItemId(itemId) || !isSpineRatio(spineRatio) || !isReadingRecord(input)) {
            return NextResponse.json({ error: "도서 기록 입력값이 올바르지 않습니다" }, { status: 400 });
        }

        const book = await fetchYes24Book(itemId);
        if (!book) return NextResponse.json({ error: "도서를 찾을 수 없습니다" }, { status: 404 });

        const totalPages = book.pages ?? 0;
        const record = normalizeReadingRecord(input, totalPages);
        const recordError = getReadingRecordError(record, totalPages);
        if (recordError) return NextResponse.json({ error: recordError }, { status: 400 });

        const isAdded = await addLibraryBook(result.uid, book, spineRatio, record);
        if (!isAdded) return NextResponse.json({ error: "이미 추가된 도서입니다" }, { status: 409 });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("사용자 서재 도서 추가 실패 : ", error);
        return NextResponse.json({ error: "서재에 추가하지 못했습니다. 잠시 후 다시 시도해 주세요" }, { status: 500 });
    }
}
