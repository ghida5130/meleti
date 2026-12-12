// app/api/books/yes24/route.ts
import { NextRequest, NextResponse } from "next/server";
import { fetchYes24Items } from "@/lib/api/fetchYes24Items";

const allowedTypes = ["bestseller", "newproductAttention", "bestsellerSteady"];

// YES24에서 타입에 따른 도서 목록 조회 (베스트셀러, 신간, 스테디셀러)
// req: 조회할 타입
// res: 조회 결과
export async function GET(req: NextRequest) {
    const type = req.nextUrl.searchParams.get("type") ?? "bestseller";

    if (!allowedTypes.includes(type)) {
        return NextResponse.json({ error: "올바른 type이 필요합니다" }, { status: 400 });
    }

    try {
        const items = await fetchYes24Items(type);
        return NextResponse.json(items);
    } catch (error) {
        console.error("YES24 도서 목록 조회 에러:", error);
        return NextResponse.json({ error: "YES24 도서 목록 조회 실패" }, { status: 500 });
    }
}
