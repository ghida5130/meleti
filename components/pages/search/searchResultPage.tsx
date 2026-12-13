import Image from "next/image";
import Link from "next/link";
import styles from "./searchResultPage.module.scss";
import { findBookCategory } from "@/utils/book/bookCategories";

// public
import backArrow from "@/public/ui/back_arrow.svg";

// components
import CategoryChips from "@/components/book/categoryChips";
import SearchResultList from "@/components/search/searchResultList";

interface SearchResultPageProps {
    query?: string;
    categoryId?: string;
}

// 검색 결과 화면 - 검색어가 없으면 선택한 분야의 베스트셀러를 표시
export default function SearchResultPage({ query, categoryId }: SearchResultPageProps) {
    const category = findBookCategory(categoryId);

    return (
        <div className={styles.wrap}>
            <div className={styles.header}>
                <Link href="/search" aria-label="검색으로 돌아가기">
                    <Image src={backArrow} alt="" width={20} />
                </Link>
                <h1 className={styles.title}>{query ? `"${query}" 검색 결과` : `${category?.name ?? ""} 베스트셀러`}</h1>
            </div>
            <CategoryChips selectedId={category?.id} query={query} />
            {query || category ? (
                <SearchResultList query={query} categoryId={category?.id} />
            ) : (
                <p className={styles.message}>검색어를 입력하거나 분야를 선택해 주세요.</p>
            )}
            <p className={styles.source}>도서 정보 제공: YES24</p>
        </div>
    );
}
