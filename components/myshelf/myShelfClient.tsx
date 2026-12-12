"use client";

import { useState } from "react";
import Image, { StaticImageData } from "next/image";
import Link from "next/link";
import styles from "./myshelf.module.scss";

// public
import totalReadIcon from "@/public/myshelf/totalRead.svg";
import thisYearReadIcon from "@/public/myshelf/thisYearRead.svg";
import planReadIcon from "@/public/myshelf/planRead.svg";
import { UsersBookInfo } from "@/app/api/users/library/route";

// hooks & utils
import { useUserData } from "@/hooks/redux/useUserData";
import { useSecureGetQuery } from "@/hooks/queries/useSecureGetQuery";

// components
import Loading from "@/app/loading";
import BookCard from "./bookCard";

// 서재 목록을 걸러 보는 탭 ("전체" 또는 독서 상태)
const statusTabs = ["전체", "읽는 중인 책", "읽은 책", "읽고 싶은 책"];

export default function MyShelfClient() {
    const { userName } = useUserData();
    const { data, isLoading, error } = useSecureGetQuery<UsersBookInfo[]>("/api/users/library");
    const books = data ?? [];

    const finishedBooks = books.filter((book) => book.status === "읽은 책");
    const thisYear = new Date().getFullYear();
    const finishedThisYear = finishedBooks.filter((book) => book.finishedAt && new Date(book.finishedAt).getFullYear() === thisYear);
    const wishedBooks = books.filter((book) => book.status === "읽고 싶은 책");
    const readingBooks = books.filter((book) => book.status === "읽는 중인 책");

    const [selectedTab, setSelectedTab] = useState(statusTabs[0]);
    const booksToShow = selectedTab === "전체" ? books : books.filter((book) => book.status === selectedTab);

    if (error) return <p>사용자 서재 데이터 불러오기 실패</p>;

    return (
        <>
            <p style={{ fontSize: "25px", fontWeight: "800" }}>{userName} 님의 서재</p>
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

interface recordBoxTypes {
    imageSrc: StaticImageData;
    imageAlt: string;
    title: string;
    data: string;
}

const RecordBox = ({ imageSrc, imageAlt, title, data }: recordBoxTypes) => {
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
