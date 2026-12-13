import { unstable_cache } from "next/cache";
import { requestYes24 } from "@/lib/api/requestYes24";
import { Yes24GoodsInfo, Yes24ItemsType } from "@/types/yes24";

// 국내도서 전체 분야
const ALL_BOOKS = "001";
// 도서 목록 보관 시간 (초) - 같은 목록을 하루 동안 YES24에 다시 요청하지 않음
const CACHE_SECONDS = 86400;

// 세트 상품은 isbn13이 비어 있으므로 제외하고 캐러셀에 필요한 값만 남김
function toCarouselItems(items: Yes24GoodsInfo[]): Yes24ItemsType[] {
    return items
        .filter((item) => item.isbn13)
        .slice(0, 10)
        .map(({ itemId, title, author, cover }) => ({ itemId, title, author, cover }));
}

// 종류별 도서 목록 조회 (베스트셀러, 신간, 스테디셀러) - categoryId를 주면 그 분야만
export const fetchYes24Items = unstable_cache(
    async (type: string, categoryId: string = ALL_BOOKS) =>
        toCarouselItems(await requestYes24(`/v1/category/${type}`, { categoryId, pageSize: 20 })),
    ["yes24-items"],
    { revalidate: CACHE_SECONDS }
);

// 같은 작가의 다른 책 조회 - authorName: 저자 한 명의 이름
export const fetchYes24AuthorBooks = unstable_cache(
    async (authorName: string) => {
        const items = await requestYes24("/v1/goods/itemList", { query: authorName, category: "BOOK", pageSize: 20 });

        // 제목에만 이름이 들어간 책을 빼기 위해 저자 표기에 이름이 있는 책만 남김
        return toCarouselItems(items.filter((item) => item.author.includes(authorName)));
    },
    ["yes24-author-books"],
    { revalidate: CACHE_SECONDS }
);
