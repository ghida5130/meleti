"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useInfiniteQuery } from "@tanstack/react-query";
import styles from "@/components/pages/search/searchResultPage.module.scss";

// types
import { UsersBookInfo } from "@/types/library";
import { SearchResultListProps } from "@/types/props/search";
import { Yes24SearchResponse, Yes24SearchResultType } from "@/types/yes24";

// hooks & utils
import { useSecureGetQuery } from "@/hooks/queries/useSecureGetQuery";
import { useToast } from "@/hooks/redux/useToast";
import { useUserData } from "@/hooks/redux/useUserData";
import { DEMO_WRITE_MESSAGE } from "@/lib/demo/demoUser";

// components
import Loading from "@/app/loading";
import AddToLibraryPopup from "@/components/book/popup/addToLibraryPopup";

// 검색할 때마다 서재를 다시 조회하지 않도록 보관하는 시간 (책을 추가하면 바로 새로 조회)
const LIBRARY_STALE_TIME_MS = 5 * 60 * 1000;

// 검색 결과 목록 - "더 보기"를 누를 때마다 다음 페이지를 이어 붙임
export default function SearchResultList({ query, categoryId }: SearchResultListProps) {
    const { isLogin, isDemo } = useUserData();
    const { setToast } = useToast();
    // 서재에 추가하려고 고른 책
    const [bookToAdd, setBookToAdd] = useState<Yes24SearchResultType | null>(null);
    // 이미 서재에 담은 책을 표시하기 위한 내 서재
    const { data: libraryBooks = [] } = useSecureGetQuery<UsersBookInfo[]>("/api/users/library", {
        enabled: isLogin,
        staleTime: LIBRARY_STALE_TIME_MS,
    });
    const { data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteQuery({
        queryKey: ["bookSearch", query, categoryId],
        queryFn: async ({ pageParam }): Promise<Yes24SearchResponse> => {
            const params = new URLSearchParams({ page: String(pageParam) });
            if (query) params.set("query", query);
            if (categoryId) params.set("categoryId", categoryId);

            const response = await fetch(`/api/books/yes24/search?${params}`);
            if (!response.ok) throw new Error("검색 결과 조회 실패");
            return response.json();
        },
        initialPageParam: 1,
        getNextPageParam: (lastPage, pages) => (lastPage.hasMore ? pages.length + 1 : undefined),
    });

    if (isLoading) return <Loading />;
    if (isError) return <p className={styles.message}>검색 결과를 불러오지 못했습니다.</p>;

    const books = data?.pages.flatMap((page) => page.items) ?? [];
    const libraryIds = new Set(libraryBooks.map((book) => book.id));

    const handleAddClick = (book: Yes24SearchResultType) => {
        if (!isLogin) setToast({ message: "로그인이 필요합니다", type: "error" });
        else if (isDemo) setToast({ message: DEMO_WRITE_MESSAGE, type: "error" });
        else setBookToAdd(book);
    };

    return (
        <>
            {!books.length && !hasNextPage && <p className={styles.message}>검색 결과가 없습니다.</p>}
            <ul className={styles.list}>
                {books.map((book) => (
                    <li key={book.itemId} className={styles.item}>
                        <Link href={`/book/${book.itemId}`} className={styles.bookLink}>
                            <div className={styles.cover}>
                                <Image src={book.cover} alt="" fill sizes="80px" />
                            </div>
                            <div className={styles.bookInfo}>
                                <p className={styles.bookTitle}>{book.title}</p>
                                <p className={styles.bookAuthor}>{book.author}</p>
                                <p className={styles.bookMeta}>
                                    {book.publisher} · {book.publishDate}
                                </p>
                                {book.starScore > 0 && <p className={styles.bookScore}>★ {book.starScore}</p>}
                            </div>
                        </Link>
                        {libraryIds.has(String(book.itemId)) ? (
                            <Link href={`/myshelf/detail/${book.itemId}`} className={styles.addedLink}>
                                담김
                            </Link>
                        ) : (
                            <button
                                type="button"
                                className={styles.addButton}
                                aria-label={`${book.title} 서재에 담기`}
                                onClick={() => handleAddClick(book)}
                            >
                                담기
                            </button>
                        )}
                    </li>
                ))}
            </ul>
            {hasNextPage && (
                <button className={styles.moreButton} onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                    {isFetchingNextPage ? "불러오는 중..." : "더 보기"}
                </button>
            )}
            {bookToAdd && (
                <div className={styles.popupWrap}>
                    <AddToLibraryPopup
                        itemId={String(bookToAdd.itemId)}
                        bookTitle={bookToAdd.title}
                        onClose={() => setBookToAdd(null)}
                    />
                </div>
            )}
        </>
    );
}
