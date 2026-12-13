import Link from "next/link";
import styles from "./categoryChips.module.scss";
import { bookCategories } from "@/utils/book/bookCategories";

interface CategoryChipsProps {
    // 선택된 분야 번호
    selectedId?: string;
    // 검색어 - 있으면 분야를 바꿔도 검색어가 유지되고 "전체"가 함께 표시됨
    query?: string;
}

// 분야 바로가기 - 누르면 그 분야의 목록(검색 결과 화면)으로 이동
export default function CategoryChips({ selectedId, query }: CategoryChipsProps) {
    const queryParam = query ? `query=${encodeURIComponent(query)}&` : "";

    return (
        <ul className={styles.chips}>
            {query && (
                <li>
                    <Link href={`/search/result?query=${encodeURIComponent(query)}`} aria-current={!selectedId || undefined}>
                        전체
                    </Link>
                </li>
            )}
            {bookCategories.map((category) => (
                <li key={category.id}>
                    <Link
                        href={`/search/result?${queryParam}categoryId=${category.id}`}
                        aria-current={selectedId === category.id || undefined}
                    >
                        {category.name}
                    </Link>
                </li>
            ))}
        </ul>
    );
}
