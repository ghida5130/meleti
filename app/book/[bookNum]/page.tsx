import type { Metadata } from "next";
import { AladinItemLookupType } from "@/app/api/books/aladin/lookup/route";
import BookDetailPage from "@/components/pages/book/bookDetailpage";
import { splitBookTitle } from "@/utils/book/splitBookTitle";

// 동적 메타데이터
export async function generateMetadata({ params }: { params: { bookNum: string } }): Promise<Metadata> {
    const isbn13 = params.bookNum;
    const res = await fetch(`${process.env.SERVER_BASE_URL}/api/books/aladin/lookup?type=${isbn13}`, {
        next: { revalidate: 0 },
    });

    if (!res.ok) {
        return { title: "Meleti - 도서 정보" };
    }

    const book = (await res.json()) as AladinItemLookupType;
    const [title] = splitBookTitle(book.title, book.subInfo.subTitle ?? "");
    const pageTitle = `Meleti - ${title}`;
    const coverImage = { url: book.cover, alt: `${title} 표지` };

    return {
        title: pageTitle,
        description: book.description,
        keywords: [title, book.author, book.publisher, book.categoryName],
        authors: [{ name: book.author }],
        openGraph: {
            type: "book",
            siteName: "Meleti",
            locale: "ko_KR",
            url: `/book/${isbn13}`,
            title: pageTitle,
            description: book.description,
            images: [coverImage],
            isbn: book.isbn13,
            releaseDate: book.pubDate,
            authors: [book.author],
            tags: [book.categoryName],
        },
        twitter: {
            card: "summary",
            title: pageTitle,
            description: book.description,
            images: [coverImage],
        },
        alternates: {
            canonical: `/book/${isbn13}`,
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
