import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth/session";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { fetchYes24Book, isYes24ItemId } from "@/lib/api/fetchYes24Book";
import { placeBook } from "@/lib/bookshelves/bookshelves";
import { BOOKSHELF_COUNT, MAX_SHELF_COUNT } from "@/utils/book/bookshelfLimits";
import { isSpineRatio } from "@/utils/book/spineThickness";

// 0부터 시작하는 순서 값 검사 (count: 최대 개수)
function isIndex(value: unknown, count: number): value is number {
    return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < count;
}

// 책 한 권을 책장에 바로 꽂기
// req: 상품번호, 책등 비율, 책장과 단의 순서 (PlaceBookInput)
export async function POST(req: NextRequest) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifySession(req, true);
        if (session instanceof Response) return session;

        const { itemId, spineRatio, bookshelfIndex, shelfIndex } = await req.json();
        if (
            !isYes24ItemId(itemId) ||
            !isSpineRatio(spineRatio) ||
            !isIndex(bookshelfIndex, BOOKSHELF_COUNT) ||
            !isIndex(shelfIndex, MAX_SHELF_COUNT)
        ) {
            return NextResponse.json({ error: "책장 입력값이 올바르지 않습니다" }, { status: 400 });
        }

        const book = await fetchYes24Book(itemId);
        if (!book) return NextResponse.json({ error: "도서를 찾을 수 없습니다" }, { status: 404 });

        const placeError = await placeBook(session.uid, book, { itemId, spineRatio, bookshelfIndex, shelfIndex });
        if (placeError) return NextResponse.json({ error: placeError }, { status: 409 });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("책장에 책 꽂기 실패:", error);
        return NextResponse.json({ error: "책장에 꽂지 못했습니다. 잠시 후 다시 시도해 주세요" }, { status: 500 });
    }
}
