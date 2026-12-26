import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth/session";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { deleteQuote, getUserQuote, updateQuote } from "@/lib/quotes/quotes";
import { parseQuoteEdit } from "@/lib/quotes/quoteEdit";

const notFound = () => NextResponse.json({ error: "글귀를 찾을 수 없습니다" }, { status: 404 });

// 내가 남긴 글귀 한 건 조회
export async function GET(req: NextRequest, { params }: { params: { quoteId: string } }) {
    try {
        const session = await verifySession(req);
        if (session instanceof Response) return session;

        const quote = await getUserQuote(session.uid, params.quoteId);
        if (!quote) return notFound();
        return NextResponse.json(quote, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        console.error("글귀 조회 실패:", error);
        return NextResponse.json({ error: "글귀를 불러오지 못했습니다" }, { status: 500 });
    }
}

// 글귀 수정
// req: 쪽수, 문장, 공개 여부 (QuoteEdit)
export async function PATCH(req: NextRequest, { params }: { params: { quoteId: string } }) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifySession(req, true);
        if (session instanceof Response) return session;

        const quoteEdit = parseQuoteEdit(await req.json());
        if (!quoteEdit) return NextResponse.json({ error: "글귀 입력값이 올바르지 않습니다" }, { status: 400 });

        const isUpdated = await updateQuote(session.uid, params.quoteId, quoteEdit);
        if (!isUpdated) return notFound();
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("글귀 수정 실패:", error);
        return NextResponse.json({ error: "글귀를 수정하지 못했습니다" }, { status: 500 });
    }
}

// 글귀 삭제
export async function DELETE(req: NextRequest, { params }: { params: { quoteId: string } }) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifySession(req, true);
        if (session instanceof Response) return session;

        const isDeleted = await deleteQuote(session.uid, params.quoteId);
        if (!isDeleted) return notFound();
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("글귀 삭제 실패:", error);
        return NextResponse.json({ error: "글귀를 삭제하지 못했습니다" }, { status: 500 });
    }
}
