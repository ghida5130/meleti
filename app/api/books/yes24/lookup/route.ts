import { NextResponse, NextRequest } from "next/server";
import { requestYes24 } from "@/lib/api/requestYes24";
import { formatPublishDate } from "@/utils/book/formatPublishDate";

export const dynamic = "force-dynamic";

export interface Yes24ItemLookupType {
    itemId: number;
    title: string;
    subTitle: string;
    author: string;
    publisher: string;
    publishDate: string;
    isbn13: string | null;
    description: string;
    cover: string;
    sideCover: string;
    backCover: string;
    goodsSortNm: string;
    link: string;
    pages: number | null;
    weight: number | null;
    // 도서 크기 (단위: mm)
    size: {
        width: number | null;
        height: number | null;
        thickness: number | null;
    };
}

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

// YES24에서 도서 상세정보 조회
// req: YES24 상품번호 (itemId)
// res: 도서 상세정보
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const itemId = searchParams.get("itemId");

        if (!itemId || !/^\d+$/.test(itemId)) {
            return NextResponse.json({ error: "올바른 itemId가 필요합니다" }, { status: 400 });
        }

        const [item] = await requestYes24("/v1/goods/itemDetail", {
            searchType: "ItemId",
            query: itemId,
            detail: "Y",
        });

        if (!item) {
            return NextResponse.json({ error: "도서를 찾을 수 없습니다" }, { status: 404 });
        }

        // YES24의 length는 세로, height는 두께
        const result: Yes24ItemLookupType = {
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

        return NextResponse.json(result);
    } catch (error) {
        console.error("YES24 도서 상세 조회 에러 : ", error);
        return NextResponse.json({ error: "YES24 도서 상세 조회 실패" }, { status: 500 });
    }
}
