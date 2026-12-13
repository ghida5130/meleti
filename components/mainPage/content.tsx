import styles from "./home.module.scss";
import { bookCategories } from "@/utils/book/bookCategories";

// components
import SectionTitle from "../ui/sectionTitle";
import CategoryChips from "../book/categoryChips";
import BookCarouselSection from "../book/carousel/bookCarouselSection";
import TodayQuote from "./todayQuote";

const [novel, essay] = bookCategories;

// 메인 화면 배너 아래의 구역들
export default function Content() {
    return (
        <div className={styles.content}>
            <section>
                <SectionTitle title="분야별로 찾기" />
                <CategoryChips />
            </section>
            <BookCarouselSection title="베스트셀러" type="bestseller" />
            <TodayQuote />
            <BookCarouselSection title="주목할 만한 신간" type="newproductAttention" />
            <BookCarouselSection title="소설 베스트셀러" type="bestseller" categoryId={novel.id} />
            <BookCarouselSection title="에세이 베스트셀러" type="bestseller" categoryId={essay.id} />
            <BookCarouselSection title="스테디셀러" type="bestsellerSteady" />
            <p className={styles.source}>도서 정보 제공: YES24</p>
        </div>
    );
}
