"use client";

import Link from "next/link";
import styles from "./search.module.scss";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// public
import searchBtn from "@/public/ui/searchBtn.svg";
import backArrow from "@/public/ui/back_arrow.svg";

const recentSearchStorageKey = "meleti:recent-searches";

// 검색어 입력과 최근 검색어 목록
export default function SearchClient() {
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);

    useEffect(() => {
        inputRef.current?.focus();
        try {
            const saved: unknown = JSON.parse(localStorage.getItem(recentSearchStorageKey) ?? "[]");
            if (Array.isArray(saved)) {
                const keywords = saved
                    .filter((keyword): keyword is string => typeof keyword === "string")
                    .map((keyword) => keyword.trim())
                    .filter(Boolean);
                setRecentSearches(Array.from(new Set(keywords)).slice(0, 10));
            }
        } catch {
            // - 저장된 검색 기록을 읽을 수 없으면 빈 목록 유지
        }
    }, []);

    const saveRecentSearch = (keyword: string) => {
        const updated = [keyword, ...recentSearches.filter((item) => item !== keyword)].slice(0, 10);
        setRecentSearches(updated);
        try {
            localStorage.setItem(recentSearchStorageKey, JSON.stringify(updated));
        } catch {
            // - 저장소 사용이 제한되어도 검색 진행
        }
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        // 문서 전체를 다시 받는 기본 제출 대신 화면만 전환
        e.preventDefault();
        const value = inputRef.current?.value.trim();
        if (!value) {
            alert("검색어를 입력해주세요.");
            return;
        }
        if (inputRef.current) inputRef.current.value = value;
        saveRecentSearch(value);
        router.push(`/search/result?query=${encodeURIComponent(value)}`);
    };

    return (
        <>
            <div className={styles.searchArea}>
                <Link href="/" aria-label="홈으로">
                    <Image src={backArrow} alt="" width={20} />
                </Link>
                <form
                    className={styles.searchFormArea}
                    data-testid="search-form"
                    onSubmit={handleSubmit}
                >
                    <label htmlFor="search-input" className="sr-only">
                        검색어
                    </label>
                    <input
                        id="search-input"
                        ref={inputRef}
                        className={styles.searchInputArea}
                        name="query"
                        type="text"
                        placeholder="검색어를 입력하세요"
                    />
                    <button type="submit" aria-label="검색">
                        <Image src={searchBtn} alt="" width={18} />
                    </button>
                </form>
            </div>

            <div className={styles.recentSearchArea}>
                <h2 className={styles.sectionTitle}>최근 검색어</h2>
                {recentSearches.length > 0 ? (
                    <ul className={styles.recentSearchList}>
                        {recentSearches.map((keyword) => (
                            <li key={keyword}>
                                <Link
                                    href={`/search/result?query=${encodeURIComponent(keyword)}`}
                                    onClick={() => saveRecentSearch(keyword)}
                                >
                                    {keyword}
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className={styles.emptySearch}>최근 검색어가 없습니다.</p>
                )}
            </div>
        </>
    );
}
