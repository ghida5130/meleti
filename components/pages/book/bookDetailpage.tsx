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

// components
import DivideLine from "@/components/ui/divideLine";
import Carousel from "@/components/mainPage/carousel";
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
                    <h1 style={{ fontSize: "25px", fontWeight: "600" }}>{book.title}</h1>
                    {book.subTitle && <h2 style={{ fontSize: "20px" }}>{book.subTitle}</h2>}
                    <p>
                        <Image
                            src={authorIcon}
                            alt="authorIcon"
                            width={14}
                            style={{ display: "inline-block" }}
                            priority
                        />
                        &nbsp;{book.author}
                    </p>
                    <p>
                        <Image
                            src={publisherIcon}
                            alt="publisherIcon"
                            width={14}
                            style={{ display: "inline-block" }}
                            priority
                        />
                        <span className={styles.publisher}>&nbsp;{book.publisher}</span> | {book.publishDate}
                    </p>
                    <p>
                        <Image src={pagesIcon} alt="pageIcon" width={14} style={{ display: "inline-block" }} priority />
                        &nbsp;{book.pages ?? "-"} 페이지
                    </p>
                </section>
                <DivideLine />
                <section className={styles.infoArea}>
                    <SectionTitle title="• 카테고리" />
                    <p>{book.goodsSortNm}</p>
                    <SectionTitle title="• 책 소개" />
                    <p style={{ lineHeight: "1.5", whiteSpace: "pre-line" }}>{book.description}</p>
                    <p style={{ fontSize: "14px" }}>
                        도서 정보 제공: YES24 |{" "}
                        <a href={book.link} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
                            YES24에서 보기
                        </a>
                    </p>
                </section>
                <DivideLine />
                <section className={styles.quotesArea}>
                    <SectionTitle title="이 책의 글귀" />
                    <p>&quot;이곳에 저장된 글귀가 표시됩니다.&quot;</p>
                    <p>&quot;이곳에 저장된 글귀가 표시됩니다.&quot;</p>
                    <p>&quot;이곳에 저장된 글귀가 표시됩니다.&quot;</p>
                    <p>&quot;이곳에 저장된 글귀가 표시됩니다.&quot;</p>
                </section>
                <DivideLine />
                <section className={styles.bookRecommendArea}>
                    <SectionTitle title="관련 도서" />
                    <Carousel />
                    <p>추천도서, 관련도서, 같은 작가의 책 등</p>
                    <Carousel />
                </section>
            </div>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLD).replace(/</g, "\\u003c") }} />
        </>
    );
}
