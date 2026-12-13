"use client";

import Image from "next/image";
import styles from "./quoteBookPicker.module.scss";
import { Yes24SearchResultType } from "@/types/yes24";
import { useBookSearch } from "@/hooks/queries/useBookSearch";
import Loading from "@/app/loading";
import searchBtn from "@/public/ui/searchBtn.svg";

// 글귀를 남길 책을 검색해서 고르는 영역
export default function QuoteBookPicker({ onSelect }: { onSelect: (book: Yes24SearchResultType) => void }) {
    const { keyword, setKeyword, search, searchedKeyword, results, isSearching } = useBookSearch();

    return (
        <div>
            <form
                className={styles.searchBar}
                onSubmit={(e) => {
                    e.preventDefault();
                    search();
                }}
            >
                <input
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="책 제목이나 저자를 검색해 주세요"
                    aria-label="책 검색어"
                />
                <button type="submit" aria-label="검색">
                    <Image src={searchBtn} alt="" width={18} />
                </button>
            </form>

            {isSearching && <Loading />}
            {!isSearching && searchedKeyword && !results.length && (
                <p className={styles.empty}>검색 결과가 없습니다.</p>
            )}
            {!isSearching && (
                <ul className={styles.results}>
                    {results.map((book) => (
                        <li key={book.itemId}>
                            <button type="button" className={styles.resultItem} onClick={() => onSelect(book)}>
                                <Image src={book.cover} alt="" width={40} height={58} />
                                <span className={styles.bookInfo}>
                                    <span className={styles.bookTitle}>{book.title}</span>
                                    <span className={styles.bookAuthor}>{book.author}</span>
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
