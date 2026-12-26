import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth/session";
import { isYes24ItemId } from "@/lib/api/fetchYes24Book";
import { getLibraryBook } from "@/lib/library/library";
import { getDemoBooks } from "@/lib/demo/books";

export async function GET(req: NextRequest, { params }: { params: { itemId: string } }) {
    const session = await verifySession(req);
    if (session instanceof Response) return session;
    if (!isYes24ItemId(params.itemId)) {
        return NextResponse.json({ error: "itemId가 올바르지 않습니다" }, { status: 400 });
    }
    if (session.isDemo) {
        const book = getDemoBooks().find((item) => item.id === params.itemId);
        return book
            ? NextResponse.json(book, { headers: { "Cache-Control": "no-store" } })
            : NextResponse.json({ error: "서재에 없는 책입니다" }, { status: 404 });
    }

    try {
        const book = await getLibraryBook(session.uid, params.itemId);
        if (!book) return NextResponse.json({ error: "서재에 없는 책입니다" }, { status: 404 });
        return NextResponse.json(book, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        console.error("서재 상세 조회 실패:", error);
        return NextResponse.json({ error: "서재 상세 조회에 실패했습니다" }, { status: 500 });
    }
}
