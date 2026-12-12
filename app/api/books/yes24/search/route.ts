import { NextResponse, NextRequest } from "next/server";
import { requestYes24 } from "@/lib/api/requestYes24";
import { formatPublishDate } from "@/utils/book/formatPublishDate";
import { Yes24SearchResultType } from "@/types/yes24";

export const dynamic = "force-dynamic";

// YES24에서 도서 검색
// req: 검색어
// res: 검색 결과
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const query = searchParams.get("query");

        if (!query?.trim() || query.length > 100) {
            return NextResponse.json({ error: "쿼리 파라미터 없음: query" }, { status: 400 });
        }

        // category=BOOK으로 eBook 제외, detail=Y로 별점(starScore) 포함
        const items = await requestYes24("/v1/goods/itemList", {
            query: query.trim(),
            category: "BOOK",
            detail: "Y",
            pageSize: 20,
        });

        // 세트 상품은 isbn13이 비어 있으므로 제외
        const result: Yes24SearchResultType[] = items
            .filter((item) => item.isbn13)
            .slice(0, 10)
            .map((item) => ({
                itemId: item.itemId,
                title: item.title,
                author: item.author,
                publisher: item.publisher,
                publishDate: formatPublishDate(item.publishDate),
                shopPrice: item.shopPrice,
                salePrice: item.salePrice,
                starScore: item.starScore ?? 0,
                cover: item.cover,
            }));

        return NextResponse.json(result);
    } catch (error) {
        console.error("YES24 도서 검색 결과 조회 에러 : ", error);
        return NextResponse.json({ error: "YES24 도서 검색 결과 조회 실패" }, { status: 500 });
    }
}
