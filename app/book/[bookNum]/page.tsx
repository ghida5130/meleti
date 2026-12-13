import type { Metadata } from "next";
import { fetchYes24Book, isYes24ItemId } from "@/lib/api/fetchYes24Book";
import BookDetailPage from "@/components/pages/book/bookDetailpage";
import { parseAuthorNames } from "@/utils/book/parseAuthorNames";

// 동적 메타데이터
export async function generateMetadata({ params }: { params: { bookNum: string } }): Promise<Metadata> {
    const itemId = params.bookNum;
    // 본문과 같은 조회 결과를 함께 사용 (하루 동안 보관)
    const book = isYes24ItemId(itemId) ? await fetchYes24Book(itemId) : null;

    if (!book) {
        return { title: "Meleti - 도서 정보" };
    }

    const authorNames = parseAuthorNames(book.author);
    const pageTitle = `Meleti - ${book.title}`;
    // 책 소개의 줄바꿈을 공백으로 바꾸고 검색 결과에 표시되는 길이로 자름
    const description = book.description.replace(/\s+/g, " ").slice(0, 160);
    const coverImage = { url: book.cover, alt: `${book.title} 표지` };

    return {
        title: pageTitle,
        description,
        keywords: [book.title, ...authorNames, book.publisher, book.goodsSortNm],
        authors: authorNames.map((name) => ({ name })),
        openGraph: {
            type: "book",
            siteName: "Meleti",
            locale: "ko_KR",
            url: `/book/${itemId}`,
            title: pageTitle,
            description,
            images: [coverImage],
            isbn: book.isbn13 ?? undefined,
            releaseDate: book.publishDate,
            authors: authorNames,
            tags: [book.goodsSortNm],
        },
        twitter: {
            card: "summary",
            title: pageTitle,
            description,
            images: [coverImage],
        },
        alternates: {
            canonical: `/book/${itemId}`,
        },
        robots: {
            index: true,
            follow: true,
        },
    };
}

export default async function Book({ params }: { params: { bookNum: string } }) {
    return <BookDetailPage bookNum={params.bookNum} />;
}
