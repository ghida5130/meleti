"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./myShelf.module.scss";

// public
import totalReadIcon from "@/public/myShelf/totalRead.svg";
import thisYearReadIcon from "@/public/myShelf/thisYearRead.svg";
import planReadIcon from "@/public/myShelf/planRead.svg";

// hooks & utils
import { useUserData } from "@/hooks/redux/useUserData";
import { useSecureGetQuery } from "@/hooks/queries/useSecureGetQuery";

// components
import Loading from "@/components/ui/loading";
import BookCard from "./bookCard";
import { RecordBoxProps } from "@/types/props/myShelf";
import { READING_STATUS, UsersBookInfo } from "@/types/library";

// 서재 목록을 걸러 보는 탭 ("전체" 또는 독서 상태)
const statusTabs = [
    "전체",
    READING_STATUS.reading,
    READING_STATUS.finished,
    READING_STATUS.wish,
    READING_STATUS.stopped,
];

export default function MyShelfClient() {
    const { nickname } = useUserData();
    const { data, isLoading, error } = useSecureGetQuery<UsersBookInfo[]>("/api/users/library");
    const books = data ?? [];

    const finishedBooks = books.filter((book) => book.status === READING_STATUS.finished);
    const thisYear = new Date().getFullYear();
    const finishedThisYear = finishedBooks.filter((book) => book.finishedAt && new Date(book.finishedAt).getFullYear() === thisYear);
    const wishedBooks = books.filter((book) => book.status === READING_STATUS.wish);
    const readingBooks = books.filter((book) => book.status === READING_STATUS.reading);

    const [selectedTab, setSelectedTab] = useState(statusTabs[0]);
    const booksToShow = selectedTab === "전체" ? books : books.filter((book) => book.status === selectedTab);

    if (error) return <p>사용자 서재 데이터 불러오기 실패</p>;

    return (
        <>
            <h1 className={styles.title}>{nickname} 님의 서재</h1>
            <div className={styles.userRecordArea}>
                <RecordBox imageSrc={totalReadIcon} imageAlt="total read icon" title="읽은 책" data={`${finishedBooks.length}권`} />
                <RecordBox
                    imageSrc={thisYearReadIcon}
                    imageAlt="this year read icon"
                    title="올해 읽은 책"
                    data={`${finishedThisYear.length}권`}
                />
                <RecordBox imageSrc={planReadIcon} imageAlt="plan read icon" title="읽고 싶은 책" data={`${wishedBooks.length}권`} />
            </div>
            {readingBooks.map((book) => {
                const progress = book.totalPages > 0 ? Math.round((book.readPage / book.totalPages) * 100) : 0;

                return (
                    <Link key={book.id} className={styles.readingCard} href={`/myshelf/detail/${book.id}`}>
                        <div className={styles.readingCover}>
                            <Image
                                src={book.cover}
                                alt={`${book.title} cover image`}
                                fill
                                sizes="80px"
                                style={{ objectFit: "cover", objectPosition: "top" }}
                            />
                        </div>
                        <div className={styles.readingInfo}>
                            <p>읽는 중</p>
                            <p>{book.title}</p>
                            <div
                                className={styles.progressBar}
                                role="progressbar"
                                aria-valuenow={progress}
                                aria-valuemin={0}
                                aria-valuemax={100}
                            >
                                <div style={{ width: `${progress}%` }} />
                            </div>
                            <p>
                                {book.readPage} / {book.totalPages}쪽 · {progress}%
                            </p>
                        </div>
                    </Link>
                );
            })}
            <Link className={styles.bookshelfLink} href="/myshelf/bookshelf">
                책장에서 확인하기
            </Link>
            <div className={styles.statusTabs} role="group" aria-label="독서 상태">
                {statusTabs.map((tab) => (
                    <button
                        key={tab}
                        type="button"
                        aria-pressed={tab === selectedTab}
                        className={tab === selectedTab ? styles.statusTabActive : ""}
                        onClick={() => setSelectedTab(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </div>
            {isLoading && <Loading />}
            {!isLoading && booksToShow.length === 0 && <p className={styles.emptyText}>해당하는 책이 없습니다.</p>}
            <div className={styles.bookGrid}>
                {booksToShow.map((val) => (
                    <BookCard key={val.id} val={val} />
                ))}
            </div>
        </>
    );
}

const RecordBox = ({ imageSrc, imageAlt, title, data }: RecordBoxProps) => {
    return (
        <div className={styles.recordBox}>
            <p>
                <Image src={imageSrc} alt={imageAlt} width={18} style={{ display: "inline-block" }} />
                &nbsp;{title}
            </p>
            <p>{data}</p>
        </div>
    );
};
