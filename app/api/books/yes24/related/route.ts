import { NextResponse, NextRequest } from "next/server";
import { fetchYes24Book, isYes24ItemId } from "@/lib/api/fetchYes24Book";
import { fetchYes24AuthorBooks, fetchYes24Items } from "@/lib/api/fetchYes24Items";
import { parseAuthorNames } from "@/utils/book/parseAuthorNames";
import { bookCategories } from "@/utils/book/bookCategories";
import { Yes24ItemsType } from "@/types/yes24";

export const dynamic = "force-dynamic";

export interface Yes24RelatedBooksType {
    // 같은 작가의 다른 책
    authorBooks: Yes24ItemsType[];
    // 같은 분야의 베스트셀러 (분야를 알 수 없으면 전체 베스트셀러)
    categoryBooks: Yes24ItemsType[];
}

// 도서 상세의 관련 도서 조회
// req: YES24 상품번호 (itemId)
// res: 같은 작가의 다른 책, 같은 분야의 베스트셀러
export async function GET(req: NextRequest) {
    try {
        const itemId = new URL(req.url).searchParams.get("itemId");
        if (!isYes24ItemId(itemId)) {
            return NextResponse.json({ error: "올바른 itemId가 필요합니다" }, { status: 400 });
        }

        const book = await fetchYes24Book(itemId);
        if (!book) {
            return NextResponse.json({ error: "도서를 찾을 수 없습니다" }, { status: 404 });
        }

        const [authorName] = parseAuthorNames(book.author);
        const category = bookCategories.find(({ sortName }) => book.goodsSortNm.endsWith(sortName));

        const [authorBooks, categoryBooks] = await Promise.all([
            authorName ? fetchYes24AuthorBooks(authorName) : [],
            fetchYes24Items("bestseller", category?.id),
        ]);

        const result: Yes24RelatedBooksType = {
            authorBooks: authorBooks.filter((authorBook) => String(authorBook.itemId) !== itemId),
            categoryBooks,
        };

        return NextResponse.json(result);
    } catch (error) {
        console.error("YES24 관련 도서 조회 에러 : ", error);
        return NextResponse.json({ error: "YES24 관련 도서 조회 실패" }, { status: 500 });
    }
}
