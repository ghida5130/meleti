import styles from "@/components/book/book.module.scss";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Yes24ItemLookupType } from "@/app/api/books/yes24/lookup/route";
import { parseAuthorNames } from "@/utils/book/parseAuthorNames";
import { toXLImageUrl } from "@/utils/book/toXLImageUrl";
import { BookProvider } from "../../../providers/BookContext";

// image
import authorIcon from "@/public/bookPage/author.svg";
import publisherIcon from "@/public/bookPage/publisher.svg";
import pagesIcon from "@/public/bookPage/pages.svg";
import categoryIcon from "@/public/bookPage/category.svg";

// components
import DivideLine from "@/components/ui/divideLine";
import BookQuotes from "@/components/book/bookQuotes";
import RelatedBooks from "@/components/book/relatedBooks";
import SectionTitle from "@/components/ui/sectionTitle";
import AddToLibraryPopup from "@/components/book/popup/AddToLibraryPopup";
import Book3DViewer from "@/components/book/viewer/book3DViewer";

export default async function BookDetailPage({ bookNum }: { bookNum: string }) {
    const res = await fetch(`${process.env.SERVER_BASE_URL}/api/books/yes24/lookup?itemId=${bookNum}`, {
        next: { revalidate: 0 },
    });
    if (!res.ok) notFound();

    const book = (await res.json()) as Yes24ItemLookupType;

    // json-LD
    const jsonLD = {
        "@context": "https://schema.org",
        "@type": "Book",
        "name": book.title,
        "alternativeHeadline": book.subTitle || undefined,
        "inLanguage": "ko",
        "author": parseAuthorNames(book.author).map((name) => ({
            "@type": "Person",
            "name": name,
        })),
        "publisher": {
            "@type": "Organization",
            "name": book.publisher,
        },
        "datePublished": book.publishDate,
        "isbn": book.isbn13 ?? undefined,
        "description": book.description,
        "image": book.cover,
        "genre": book.goodsSortNm,
        "numberOfPages": book.pages ?? undefined,
        "url": `https://meleti-sigma.vercel.app/book/${bookNum}`,
    };

    return (
        <>
            <div className={styles.wrap}>
                <BookProvider>
                    <Book3DViewer
                        itemId={bookNum}
                        cover={toXLImageUrl(book.cover)}
                        sideCover={toXLImageUrl(book.sideCover)}
                        backCover={toXLImageUrl(book.backCover)}
                        size={book.size}
                    />
                    <AddToLibraryPopup
                        itemId={bookNum}
                        isbn13={book.isbn13}
                        title={book.title}
                        totalPages={book.pages ?? 0}
                        cover={book.cover}
                        sideCover={toXLImageUrl(book.sideCover)}
                        width={book.size.width}
                        height={book.size.height}
                    />
                </BookProvider>
                <section className={styles.basicInfoArea}>
                    <h1 className={styles.title}>{book.title}</h1>
                    {book.subTitle && <p className={styles.subTitle}>{book.subTitle}</p>}
                    <ul className={styles.metaList}>
                        <li>
                            <Image src={authorIcon} alt="" width={14} />
                            {book.author}
                        </li>
                        <li>
                            <Image src={publisherIcon} alt="" width={14} />
                            {book.publisher} · {book.publishDate}
                        </li>
                        <li>
                            <Image src={pagesIcon} alt="" width={14} />
                            {book.pages ?? "-"} 페이지
                        </li>
                        <li>
                            <Image src={categoryIcon} alt="" width={14} />
                            {book.goodsSortNm}
                        </li>
                    </ul>
                </section>
                <DivideLine />
                <section className={styles.section}>
                    <SectionTitle title="책 소개" />
                    <p className={styles.description}>{book.description}</p>
                    <p className={styles.source}>
                        도서 정보 제공: YES24 |{" "}
                        <a href={book.link} target="_blank" rel="noopener noreferrer">
                            YES24에서 보기
                        </a>
                    </p>
                </section>
                <DivideLine />
                <BookQuotes itemId={bookNum} />
                <DivideLine />
                <RelatedBooks itemId={bookNum} author={book.author} goodsSortNm={book.goodsSortNm} />
            </div>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLD).replace(/</g, "\\u003c") }} />
        </>
    );
}
