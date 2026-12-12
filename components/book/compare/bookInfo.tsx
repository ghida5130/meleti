import styles from "./bookInfo.module.scss";

// types
import { Yes24ItemLookupType } from "@/app/api/books/yes24/lookup/route";

type BookInfoProps = {
    book1: Yes24ItemLookupType;
    book2: Yes24ItemLookupType;
};

// 값이 없으면 "-"로 표시
function formatValue(value: number | null, unit: string): string {
    return value === null ? "-" : `${value}${unit}`;
}

export default function BookInfo({ book1, book2 }: BookInfoProps) {
    return (
        <section className={styles.booksInfoArea} aria-label="도서 정보 비교">
            <article className={styles.bookCol}>
                <h2 className={styles.titleText}>{book1.title}</h2>
                <dl>
                    <div className={styles.value}>
                        <dt>가로</dt>
                        <dd>{formatValue(book1.size.width, "mm")}</dd>
                    </div>
                    <div className={styles.value}>
                        <dt>세로</dt>
                        <dd>{formatValue(book1.size.height, "mm")}</dd>
                    </div>
                    <div className={styles.value}>
                        <dt>두께</dt>
                        <dd>{formatValue(book1.size.thickness, "mm")}</dd>
                    </div>
                    <div className={styles.value}>
                        <dt>무게</dt>
                        <dd>{formatValue(book1.weight, "g")}</dd>
                    </div>
                    <div className={styles.value}>
                        <dt>페이지수</dt>
                        <dd>{formatValue(book1.pages, "p")}</dd>
                    </div>
                    <div className={styles.value}>
                        <dt>출판일</dt>
                        <dd>{book1.publishDate}</dd>
                    </div>
                </dl>
            </article>

            <div className={styles.labelCol} aria-hidden="true">
                <p></p>
                <p>가로</p>
                <p>세로</p>
                <p>두께</p>
                <p>무게</p>
                <p>페이지수</p>
                <p>출판일</p>
            </div>

            <article className={styles.bookCol}>
                <h2 className={styles.titleText}>{book2.title}</h2>
                <dl>
                    <div className={styles.value}>
                        <dt>가로</dt>
                        <dd>{formatValue(book2.size.width, "mm")}</dd>
                    </div>
                    <div className={styles.value}>
                        <dt>세로</dt>
                        <dd>{formatValue(book2.size.height, "mm")}</dd>
                    </div>
                    <div className={styles.value}>
                        <dt>두께</dt>
                        <dd>{formatValue(book2.size.thickness, "mm")}</dd>
                    </div>
                    <div className={styles.value}>
                        <dt>무게</dt>
                        <dd>{formatValue(book2.weight, "g")}</dd>
                    </div>
                    <div className={styles.value}>
                        <dt>페이지수</dt>
                        <dd>{formatValue(book2.pages, "p")}</dd>
                    </div>
                    <div className={styles.value}>
                        <dt>출판일</dt>
                        <dd>{book2.publishDate}</dd>
                    </div>
                </dl>
            </article>
        </section>
    );
}
