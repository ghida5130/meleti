import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth/session";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { createQuote, getUserQuotes } from "@/lib/quotes/quotes";
import { QUOTE_MAX_LENGTH } from "@/types/quote";

// 사용자가 남긴 글귀 조회 (비공개 포함)
// req: YES24 상품번호 (itemId, 없으면 전체)
// res: 글귀 목록
export async function GET(req: NextRequest) {
    try {
        const session = await verifySession(req);
        if (session instanceof Response) return session;

        const itemId = req.nextUrl.searchParams.get("itemId") ?? undefined;
        const quotes = await getUserQuotes(session.uid, itemId);
        return NextResponse.json(quotes, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        console.error("사용자 글귀 조회 실패:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// 글귀 작성
export async function POST(req: NextRequest) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifySession(req, true);
        if (session instanceof Response) return session;

        const { itemId, bookTitle, bookAuthor, cover, page, text, isPublic } = await req.json();
        const trimmedText = typeof text === "string" ? text.trim() : "";

        if (
            typeof itemId !== "string" || !/^\d+$/.test(itemId) ||
            typeof bookTitle !== "string" || !bookTitle.trim() ||
            typeof bookAuthor !== "string" ||
            typeof cover !== "string" || !cover.startsWith("https://image.yes24.com/") ||
            (page !== null && (!Number.isInteger(page) || page <= 0)) ||
            !trimmedText || trimmedText.length > QUOTE_MAX_LENGTH ||
            typeof isPublic !== "boolean"
        ) {
            return NextResponse.json({ error: "글귀 입력값이 올바르지 않습니다" }, { status: 400 });
        }

        await createQuote(session, { itemId, bookTitle, bookAuthor, cover, page, text: trimmedText, isPublic });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("글귀 작성 실패:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
