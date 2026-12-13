import { unstable_cache } from "next/cache";
import { requestYes24 } from "@/lib/api/requestYes24";
import { formatPublishDate } from "@/utils/book/formatPublishDate";
import type { Yes24ItemLookupType } from "@/app/api/books/yes24/lookup/route";

// 도서 상세정보 보관 시간 (초) - 같은 책을 하루 동안 YES24에 다시 요청하지 않음
const CACHE_SECONDS = 86400;

// YES24 책 소개에 포함된 HTML 태그를 제거하고 줄바꿈만 남김
function removeHtmlTags(text: string): string {
    return text
        .replace(/<\/?br\s*\/?>/gi, "\n")
        .replace(/<[^>]*>/g, "")
        .replace(/\r\n/g, "\n")
        .trim();
}

// YES24는 값이 없을 때 null, 0, 음수를 내려주므로 모두 null로 통일
function toPositiveNumber(value: number | null | undefined): number | null {
    return value && value > 0 ? value : null;
}

// YES24에서 도서 상세정보 조회 - itemId: YES24 상품번호, 책이 없으면 null
// 도서 상세·비교 화면과 조회 API가 함께 사용
export const fetchYes24Book = unstable_cache(
    async (itemId: string): Promise<Yes24ItemLookupType | null> => {
        const [item] = await requestYes24("/v1/goods/itemDetail", {
            searchType: "ItemId",
            query: itemId,
            detail: "Y",
        });
        if (!item) return null;

        // YES24의 length는 세로, height는 두께
        return {
            itemId: item.itemId,
            title: item.title,
            subTitle: item.subTitle ?? "",
            author: item.author,
            publisher: item.publisher,
            publishDate: formatPublishDate(item.publishDate),
            isbn13: item.isbn13 || null,
            description: removeHtmlTags(item.contentDetail?.bookIntroduction ?? ""),
            cover: item.cover,
            sideCover: item.sideCover,
            backCover: item.backCover,
            goodsSortNm: item.goodsSortNm,
            link: item.link,
            pages: toPositiveNumber(item.pages),
            weight: toPositiveNumber(item.weight),
            size: {
                width: toPositiveNumber(item.width),
                height: toPositiveNumber(item.length),
                thickness: toPositiveNumber(item.height),
            },
        };
    },
    ["yes24-book"],
    { revalidate: CACHE_SECONDS }
);

// 주소로 받은 상품번호가 숫자인지 확인
export function isYes24ItemId(itemId: string | null): itemId is string {
    return itemId !== null && /^\d+$/.test(itemId);
}
