import { NextResponse, NextRequest } from "next/server";
import { fetchYes24Book, isYes24ItemId } from "@/lib/api/fetchYes24Book";

export const dynamic = "force-dynamic";

// YES24에서 도서 상세정보 조회
// req: YES24 상품번호 (itemId)
// res: 도서 상세정보
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const itemId = searchParams.get("itemId");

        if (!isYes24ItemId(itemId)) {
            return NextResponse.json({ error: "올바른 itemId가 필요합니다" }, { status: 400 });
        }

        const book = await fetchYes24Book(itemId);
        if (!book) {
            return NextResponse.json({ error: "도서를 찾을 수 없습니다" }, { status: 404 });
        }

        return NextResponse.json(book);
    } catch (error) {
        console.error("YES24 도서 상세 조회 에러 : ", error);
        return NextResponse.json({ error: "YES24 도서 상세 조회 실패" }, { status: 500 });
    }
}
