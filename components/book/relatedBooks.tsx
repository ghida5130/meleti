import { Suspense } from "react";
import styles from "./book.module.scss";
import { fetchYes24AuthorBooks } from "@/lib/api/fetchYes24Items";
import { parseAuthorNames } from "@/utils/book/parseAuthorNames";
import { bookCategories } from "@/utils/book/bookCategories";
import SectionTitle from "@/components/ui/sectionTitle";
import CarouselSlot from "./carousel/carouselSlot";
import CarouselSkeleton from "./carousel/carouselSkeleton";
import BookCarouselSection from "./carousel/bookCarouselSection";

interface RelatedBooksProps {
    itemId: string;
    // YES24 저자 표기 (예: "무라카미 하루키 저/홍은주 역")
    author: string;
    // YES24 분야 이름 (예: "국내도서-소설/시/희곡")
    goodsSortNm: string;
}

async function AuthorBooks({ itemId, authorName }: { itemId: string; authorName: string }) {
    const books = await fetchYes24AuthorBooks(authorName);
    const otherBooks = books.filter((book) => String(book.itemId) !== itemId);

    if (!otherBooks.length) return <p className={styles.emptyQuote}>이 작가의 다른 책을 찾지 못했습니다.</p>;
    return <CarouselSlot data={otherBooks} />;
}

// 도서 상세의 관련 도서 구역 - 같은 작가의 다른 책과 같은 분야의 베스트셀러
export default function RelatedBooks({ itemId, author, goodsSortNm }: RelatedBooksProps) {
    const [authorName] = parseAuthorNames(author);
    const category = bookCategories.find(({ sortName }) => goodsSortNm.endsWith(sortName));

    return (
        <div className={styles.section}>
            {authorName && (
                <section className={styles.relatedSection}>
                    <SectionTitle title={`${authorName}의 다른 책`} />
                    <Suspense fallback={<CarouselSkeleton />}>
                        <AuthorBooks itemId={itemId} authorName={authorName} />
                    </Suspense>
                </section>
            )}
            <BookCarouselSection
                title={category ? `${category.name} 베스트셀러` : "베스트셀러"}
                type="bestseller"
                categoryId={category?.id}
            />
        </div>
    );
}
