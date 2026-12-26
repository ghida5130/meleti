"use client";

import Image from "next/image";
import Link from "next/link";
import styles from "./myShelfDetailPage.module.scss";
import { Quote } from "@/types/quote";
import { useSecureGetQuery } from "@/hooks/queries/useSecureGetQuery";
import Loading from "@/components/ui/loading";
import DivideLine from "@/components/ui/divideLine";
import SectionTitle from "@/components/ui/sectionTitle";
import QuoteCard from "@/components/quote/quoteCard";
import QuoteActions from "@/components/quote/quoteActions";
import LibraryBookActions from "@/components/myShelf/libraryBookActions";
import prevPageIcon from "@/public/myShelf/backArrow.svg";
import { READING_STATUS, UsersBookInfo } from "@/types/library";

export default function MyShelfDetailPage({ itemId }: { itemId: string }) {
    const { data: book, isLoading, error } = useSecureGetQuery<UsersBookInfo>(`/api/users/library/${itemId}`);
    // 이 책에 내가 남긴 글귀 (비공개 포함)
    const { data: quotes = [] } = useSecureGetQuery<Quote[]>(`/api/users/quotes?itemId=${itemId}`);

    if (isLoading) return <Loading />;
    if (error || !book) return <p className={styles.message}>{error?.message ?? "독서 기록을 찾을 수 없습니다."}</p>;

    const readPage = book.status === READING_STATUS.finished ? book.totalPages : book.readPage;
    const progress = book.totalPages > 0 ? Math.min(100, Math.round(readPage / book.totalPages * 100)) : 0;
    const addedDate = book.addedAt?._seconds
        ? new Date(book.addedAt._seconds * 1000).toLocaleDateString("ko-KR")
        : "-";

    return (
        <div className={styles.wrap}>
            <div className={styles.header}>
                <Link href="/myshelf" aria-label="서재로 돌아가기">
                    <Image src={prevPageIcon} alt="" width={28} />
                </Link>
                <h1>{book.title}</h1>
            </div>
            <div className={styles.bookInfoArea}>
                <Image src={book.cover} alt={`${book.title} 표지`} width={150} height={220} />
                <p className={styles.status}>{book.status}</p>
                <Link href={`/book/${itemId}`} className={styles.bookLink}>
                    상세 페이지로 이동
                </Link>
                <LibraryBookActions book={book} />
            </div>
            <DivideLine />
            <section className={styles.section}>
                <SectionTitle title="나의 독서량" />
                <div className={styles.progressBar}>
                    <div style={{ width: `${progress}%` }} />
                </div>
                <p className={styles.subText}>
                    {readPage} / {book.totalPages} 페이지 ({progress}%)
                </p>
            </section>
            <DivideLine />
            <section className={styles.section}>
                <SectionTitle title="나의 독서 이력" />
                <ul className={styles.history}>
                    <li>서재에 추가한 날짜: {addedDate}</li>
                    {book.startedAt && <li>읽기 시작한 날짜: {new Date(book.startedAt).toLocaleDateString("ko-KR")}</li>}
                    {book.finishedAt && <li>다 읽은 날짜: {new Date(book.finishedAt).toLocaleDateString("ko-KR")}</li>}
                </ul>
            </section>
            <DivideLine />
            <section className={styles.section}>
                <SectionTitle title="내가 남긴 글귀" />
                {quotes.length ? (
                    <ul className={styles.quoteList}>
                        {quotes.map((quote) => (
                            <li key={quote.id}>
                                <QuoteCard quote={quote} showBook={false} actions={<QuoteActions quote={quote} />} />
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className={styles.subText}>아직 남긴 글귀가 없습니다.</p>
                )}
                <Link href={`/community/post/quote/create?itemId=${itemId}`} className={styles.quoteButton}>
                    글귀 남기기
                </Link>
            </section>
        </div>
    );
}
