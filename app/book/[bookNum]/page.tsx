import type { Metadata } from "next";
import { Yes24ItemLookupType } from "@/app/api/books/yes24/lookup/route";
import BookDetailPage from "@/components/pages/book/bookDetailpage";
import { parseAuthorNames } from "@/utils/book/parseAuthorNames";

// 동적 메타데이터
export async function generateMetadata({ params }: { params: { bookNum: string } }): Promise<Metadata> {
    const itemId = params.bookNum;
    const res = await fetch(`${process.env.SERVER_BASE_URL}/api/books/yes24/lookup?itemId=${itemId}`, {
        next: { revalidate: 0 },
    });

    if (!res.ok) {
        return { title: "Meleti - 도서 정보" };
    }

    const book = (await res.json()) as Yes24ItemLookupType;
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
