"use client";

import Image from "next/image";
import Link from "next/link";
import { useInfiniteQuery } from "@tanstack/react-query";
import styles from "@/components/pages/search/searchResultPage.module.scss";
import { Yes24SearchResponse } from "@/types/yes24";
import Loading from "@/app/loading";

interface SearchResultListProps {
    query?: string;
    categoryId?: string;
}

// 검색 결과 목록 - "더 보기"를 누를 때마다 다음 페이지를 이어 붙임
export default function SearchResultList({ query, categoryId }: SearchResultListProps) {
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

    return (
        <>
            {!books.length && !hasNextPage && <p className={styles.message}>검색 결과가 없습니다.</p>}
            <ul className={styles.list}>
                {books.map((book) => (
                    <li key={book.itemId}>
                        <Link href={`/book/${book.itemId}`} className={styles.item}>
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
                    </li>
                ))}
            </ul>
            {hasNextPage && (
                <button className={styles.moreButton} onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                    {isFetchingNextPage ? "불러오는 중..." : "더 보기"}
                </button>
            )}
        </>
    );
}
