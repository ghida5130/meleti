import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth/session";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { isYes24ItemId } from "@/lib/api/fetchYes24Book";
import { deleteLibraryBook, getLibraryBook, updateLibraryBook } from "@/lib/library/library";
import { getReadingRecordError, isReadingRecord, normalizeReadingRecord } from "@/lib/library/readingRecord";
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

// 독서 기록 수정
// req: 독서 기록 (ReadingRecord)
export async function PATCH(req: NextRequest, { params }: { params: { itemId: string } }) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifySession(req, true);
        if (session instanceof Response) return session;

        const input = await req.json();
        if (!isYes24ItemId(params.itemId) || !isReadingRecord(input)) {
            return NextResponse.json({ error: "도서 기록 입력값이 올바르지 않습니다" }, { status: 400 });
        }

        const book = await getLibraryBook(session.uid, params.itemId);
        if (!book) return NextResponse.json({ error: "서재에 없는 책입니다" }, { status: 404 });

        const record = normalizeReadingRecord(input, book.totalPages);
        const recordError = getReadingRecordError(record, book.totalPages);
        if (recordError) return NextResponse.json({ error: recordError }, { status: 400 });

        await updateLibraryBook(session.uid, params.itemId, record);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("독서 기록 수정 실패:", error);
        return NextResponse.json({ error: "독서 기록을 수정하지 못했습니다" }, { status: 500 });
    }
}

// 서재에서 책 삭제 (책장에서도 함께 빠짐)
export async function DELETE(req: NextRequest, { params }: { params: { itemId: string } }) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifySession(req, true);
        if (session instanceof Response) return session;
        if (!isYes24ItemId(params.itemId)) {
            return NextResponse.json({ error: "itemId가 올바르지 않습니다" }, { status: 400 });
        }

        const isDeleted = await deleteLibraryBook(session.uid, params.itemId);
        if (!isDeleted) return NextResponse.json({ error: "서재에 없는 책입니다" }, { status: 404 });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("서재 도서 삭제 실패:", error);
        return NextResponse.json({ error: "서재에서 삭제하지 못했습니다" }, { status: 500 });
    }
}
