import { NextResponse, NextRequest } from "next/server";
import { requestYes24 } from "@/lib/api/requestYes24";
import { formatPublishDate } from "@/utils/book/formatPublishDate";
import { findBookCategory } from "@/utils/book/bookCategories";
import { Yes24SearchResponse } from "@/types/yes24";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

// YES24에서 도서 검색
// req: 검색어(query), 분야 번호(categoryId), 페이지(page) - 검색어와 분야 중 하나는 필수
// res: 검색 결과와 다음 페이지 여부
// - 검색어가 있으면 검색 결과에서 해당 분야만 남기고, 검색어가 없으면 그 분야의 베스트셀러를 조회
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const query = searchParams.get("query")?.trim() ?? "";
        const category = findBookCategory(searchParams.get("categoryId"));
        const page = Number(searchParams.get("page") ?? 1);

        if (query.length > 100 || !Number.isInteger(page) || page < 1) {
            return NextResponse.json({ error: "올바른 검색 조건이 필요합니다" }, { status: 400 });
        }

        let items;
        if (query) {
            // category=BOOK으로 eBook 제외, detail=Y로 별점(starScore) 포함
            items = await requestYes24("/v1/goods/itemList", { query, category: "BOOK", detail: "Y", pageSize: PAGE_SIZE, page });
        } else if (category) {
            items = await requestYes24("/v1/category/bestseller", { categoryId: category.id, pageSize: PAGE_SIZE, page });
        } else {
            return NextResponse.json({ error: "검색어 또는 분야가 필요합니다" }, { status: 400 });
        }

        const result: Yes24SearchResponse = {
            items: items
                // 세트 상품은 isbn13이 비어 있으므로 제외
                .filter((item) => item.isbn13)
                .filter((item) => !category || item.goodsSortNm.endsWith(category.sortName))
                .map((item) => ({
                    itemId: item.itemId,
                    title: item.title,
                    author: item.author,
                    publisher: item.publisher,
                    publishDate: formatPublishDate(item.publishDate),
                    starScore: item.starScore ?? 0,
                    cover: item.cover,
                })),
            hasMore: items.length === PAGE_SIZE,
        };

        return NextResponse.json(result);
    } catch (error) {
        console.error("YES24 도서 검색 결과 조회 에러 : ", error);
        return NextResponse.json({ error: "YES24 도서 검색 결과 조회 실패" }, { status: 500 });
    }
}
