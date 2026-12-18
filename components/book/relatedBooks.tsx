"use client";

import { useInView } from "react-intersection-observer";
import styles from "./book.module.scss";

// types
import { Yes24RelatedBooksType } from "@/app/api/books/yes24/related/route";
import { Yes24ItemsType } from "@/types/yes24";

// hooks & utils
import { usePublicGetQuery } from "@/hooks/queries/usePublicGetQuery";
import { parseAuthorNames } from "@/utils/book/parseAuthorNames";
import { bookCategories } from "@/utils/book/bookCategories";

// components
import SectionTitle from "@/components/ui/sectionTitle";
import CarouselSlot from "./carousel/carouselSlot";
import CarouselSkeleton from "./carousel/carouselSkeleton";

interface RelatedBooksProps {
    itemId: string;
    // YES24 저자 표기 (예: "무라카미 하루키 저/홍은주 역")
    author: string;
    // YES24 분야 이름 (예: "국내도서-소설/시/희곡")
    goodsSortNm: string;
}

// 불러오는 중에는 뼈대, 책이 없으면 안내 문구, 있으면 캐러셀
function RelatedCarousel({ books, emptyText }: { books?: Yes24ItemsType[]; emptyText: string }) {
    if (!books) return <CarouselSkeleton />;
    if (!books.length) return <p className={styles.emptyQuote}>{emptyText}</p>;
    return <CarouselSlot data={books} />;
}

// 도서 상세의 관련 도서 구역 - 같은 작가의 다른 책과 같은 분야의 베스트셀러
// 처음 내려주는 화면에는 넣지 않고, 스크롤이 이 구역 근처에 닿았을 때 불러옴
// (크롤러가 도서 상세를 열 때마다 YES24를 추가로 호출하고 책 링크를 따라가는 것을 막기 위함)
export default function RelatedBooks({ itemId, author, goodsSortNm }: RelatedBooksProps) {
    const { ref, inView } = useInView({ triggerOnce: true, rootMargin: "200px" });
    const { data, error } = usePublicGetQuery<Yes24RelatedBooksType>(`/api/books/yes24/related?itemId=${itemId}`, {
        enabled: inView,
    });

    const [authorName] = parseAuthorNames(author);
    const category = bookCategories.find(({ sortName }) => goodsSortNm.endsWith(sortName));

    if (error) {
        return <p className={`${styles.section} ${styles.emptyQuote}`}>관련 도서를 불러오지 못했습니다.</p>;
    }

    return (
        <div className={styles.section} ref={ref}>
            {authorName && (
                <section className={styles.relatedSection}>
                    <SectionTitle title={`${authorName}의 다른 책`} />
                    <RelatedCarousel books={data?.authorBooks} emptyText="이 작가의 다른 책을 찾지 못했습니다." />
                </section>
            )}
            <section>
                <SectionTitle
                    title={category ? `${category.name} 베스트셀러` : "베스트셀러"}
                    moreHref={category && `/search/result?categoryId=${category.id}`}
                />
                <RelatedCarousel books={data?.categoryBooks} emptyText="베스트셀러를 찾지 못했습니다." />
            </section>
        </div>
    );
}
