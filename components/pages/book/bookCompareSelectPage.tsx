"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./bookCompareSelectPage.module.scss";
import Image from "next/image";

// types
import { Yes24ItemLookupType } from "@/app/api/books/yes24/lookup/route";
import { Yes24SearchResultType } from "@/types/yes24";

// hooks & utils
import { useToast } from "@/hooks/redux/useToast";
import { usePublicGetQuery } from "@/hooks/queries/usePublicGetQuery";
import { useBookSearch } from "@/hooks/queries/useBookSearch";

// components
import Loading from "@/app/loading";
import PageTitle from "@/components/ui/pageTitle";

// public
import searchBtn from "@/public/ui/searchBtn.svg";
import emptyBookIcon from "@/public/bookImage/compare.webp";

// 크기를 비교할 두 번째 책을 검색해서 고르는 화면 - baseItemId: 먼저 선택한 책
export default function BookCompareSelectPage({ baseItemId }: { baseItemId: string | null }) {
    const router = useRouter();
    const { setToast } = useToast();
    const [selectedBook, setSelectedBook] = useState<Yes24SearchResultType | null>(null);
    const { keyword, setKeyword, search, searchedKeyword, results, isSearching } = useBookSearch();

    const {
        data: baseData,
        isLoading: isBaseLoading,
        error: baseError,
    } = usePublicGetQuery<Yes24ItemLookupType>(`/api/books/yes24/lookup?itemId=${baseItemId}`);

    // 비교 버튼 누르면 compare 페이지로 이동
    const handleCompare = () => {
        if (baseItemId && selectedBook) {
            router.push(`/book/compare/${baseItemId}_${selectedBook.itemId}`);
        } else {
            setToast({ message: "비교할 책을 선택해주세요.", type: "error" });
        }
    };

    // 고른 책이 위쪽에 보이도록 화면 맨 위로 이동
    const handleSelect = (book: Yes24SearchResultType) => {
        setSelectedBook(book);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    if (isBaseLoading) return <Loading />;
    if (baseError || !baseData) return <p className={styles.message}>도서 정보를 불러오지 못했습니다.</p>;

    return (
        <div className={styles.wrap}>
            <PageTitle title="책 사이즈 비교하기" />
            <div className={styles.selectedArea}>
                <div className={styles.selectedBook}>
                    <div className={styles.selectedBookImage}>
                        <Image src={baseData.cover} alt="" fill sizes="110px" />
                    </div>
                    <p>{baseData.title}</p>
                </div>
                <span className={styles.versus}>VS</span>
                <div className={styles.selectedBook}>
                    {selectedBook ? (
                        <div className={styles.selectedBookImage}>
                            <Image src={selectedBook.cover} alt="" fill sizes="110px" />
                        </div>
                    ) : (
                        <div className={`${styles.selectedBookImage} ${styles.emptySelectedBook}`}>
                            <Image src={emptyBookIcon} alt="" width={28} />
                        </div>
                    )}
                    <p>{selectedBook ? selectedBook.title : "비교할 책을 골라 주세요"}</p>
                </div>
            </div>
            <button onClick={handleCompare} className={styles.compareBtn} aria-disabled={!selectedBook}>
                {selectedBook ? "크기 비교하기" : "비교할 도서 선택"}
            </button>

            <form
                className={styles.searchArea}
                onSubmit={(e) => {
                    e.preventDefault();
                    search();
                }}
            >
                <input
                    value={keyword}
                    placeholder="비교할 책을 검색해주세요."
                    aria-label="비교할 책 검색어"
                    onChange={(e) => setKeyword(e.target.value)}
                />
                <button type="submit" aria-label="검색">
                    <Image src={searchBtn} alt="" width={18} />
                </button>
            </form>

            {isSearching && <Loading />}
            {!isSearching && searchedKeyword && !results.length && (
                <p className={styles.message}>검색 결과가 없습니다.</p>
            )}
            {!isSearching && (
                <div className={styles.resultGrid}>
                    {results.map((book) => (
                        <button
                            key={book.itemId}
                            className={styles.resultItem}
                            aria-pressed={selectedBook?.itemId === book.itemId}
                            onClick={() => handleSelect(book)}
                        >
                            <div className={styles.resultImage}>
                                <Image src={book.cover} alt="" fill sizes="120px" />
                            </div>
                            <p className={styles.resultTitle}>{book.title}</p>
                            <p className={styles.resultAuthor}>{book.author.split("/")[0]}</p>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
