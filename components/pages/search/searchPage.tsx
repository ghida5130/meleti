import styles from "@/components/search/search.module.scss";

// components
import SearchClient from "@/components/search/searchClient";
import CategoryChips from "@/components/book/categoryChips";
import SectionTitle from "@/components/ui/sectionTitle";
import BookCarouselSection from "@/components/book/carousel/bookCarouselSection";

export default function SearchPage() {
    return (
        <div className={styles.searchPageWrap}>
            <SearchClient />
            <section>
                <SectionTitle title="분야별로 찾기" />
                <CategoryChips />
            </section>
            <BookCarouselSection title="지금 많이 찾는 책" type="bestseller" />
        </div>
    );
}
