import Link from "next/link";
import styles from "./categoryChips.module.scss";
import { bookCategories } from "@/utils/book/bookCategories";
import { CategoryChipsProps } from "@/types/props/book";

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
