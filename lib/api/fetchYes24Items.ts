import { requestYes24 } from "@/lib/api/requestYes24";
import { Yes24ItemsType } from "@/types/yes24";

// 국내도서 카테고리
const categoryId = "001";

export async function fetchYes24Items(type: string): Promise<Yes24ItemsType[]> {
    const items = await requestYes24(`/v1/category/${type}`, { categoryId, pageSize: 20 });

    // 세트 상품은 isbn13이 비어 있으므로 제외
    return items
        .filter((item) => item.isbn13)
        .slice(0, 10)
        .map(({ itemId, title, author, cover }) => ({ itemId, title, author, cover }));
}
