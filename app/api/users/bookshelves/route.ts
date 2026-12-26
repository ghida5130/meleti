import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth/session";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { getBookshelves, saveBookshelves } from "@/lib/bookshelves/bookshelves";
import { getDemoBookshelves } from "@/lib/demo/bookshelves";
import {
    BOOKSHELF_COUNT,
    BOOKSHELF_MATERIAL_COUNT,
    MAX_BOOKS_PER_SHELF,
    MAX_SHELF_COUNT,
} from "@/utils/book/bookshelfLimits";
import { BookshelfData } from "@/types/bookshelf";

// 요청으로 받은 책장 하나의 형식 검사
function isValidBookshelf(bookshelf: unknown): bookshelf is BookshelfData {
    if (!bookshelf || typeof bookshelf !== "object") return false;
    const { material, shelves } = bookshelf as Record<string, unknown>;

    if (!Number.isInteger(material) || (material as number) < 0 || (material as number) >= BOOKSHELF_MATERIAL_COUNT) {
        return false;
    }
    if (!Array.isArray(shelves) || shelves.length < 1 || shelves.length > MAX_SHELF_COUNT) return false;

    return shelves.every((shelf) => {
        if (!shelf || typeof shelf !== "object" || !Array.isArray(shelf.books)) return false;
        if (shelf.books.length > MAX_BOOKS_PER_SHELF) return false;
        return shelf.books.every((itemId: unknown) => typeof itemId === "string" && /^\d+$/.test(itemId));
    });
}

// 사용자 책장 목록 조회
// - req: 세션 쿠키
// res: 책장 목록 (저장한 적 없는 책장은 한 단짜리 빈 책장)
export async function GET(req: NextRequest) {
    try {
        const result = await verifySession(req);
        if (result instanceof Response) return result;
        if (result.isDemo) {
            return NextResponse.json(getDemoBookshelves(), { headers: { "Cache-Control": "no-store" } });
        }

        const bookshelves = await getBookshelves(result.uid);
        return NextResponse.json(bookshelves, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        console.error("사용자 책장 정보 불러오기 실패", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// 사용자 책장 전체 저장
// - req: 세션 쿠키, 책장 목록
export async function POST(req: NextRequest) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const result = await verifySession(req, true);
        if (result instanceof Response) return result;
        const { uid } = result;

        const { bookshelves } = await req.json();
        if (!Array.isArray(bookshelves) || bookshelves.length !== BOOKSHELF_COUNT || !bookshelves.every(isValidBookshelf)) {
            return NextResponse.json({ error: "책장 입력값이 올바르지 않습니다" }, { status: 400 });
        }

        // 한 책은 한 곳에만 꽂을 수 있음
        const allBookIds = bookshelves.flatMap((bookshelf) => bookshelf.shelves.flatMap((shelf) => shelf.books));
        if (new Set(allBookIds).size !== allBookIds.length) {
            return NextResponse.json({ error: "같은 책을 여러 곳에 꽂을 수 없습니다" }, { status: 400 });
        }

        const saveError = await saveBookshelves(uid, bookshelves);
        if (saveError) return NextResponse.json({ error: saveError }, { status: 400 });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("사용자 책장 저장 실패 : ", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
