import styles from "./bookInfo.module.scss";

// types
import { Yes24ItemLookupType } from "@/app/api/books/yes24/lookup/route";

type BookInfoProps = {
    book1: Yes24ItemLookupType;
    book2: Yes24ItemLookupType;
    // 책등 이미지로 추정한 두께 (단위: mm)
    thickness1: number | null;
    thickness2: number | null;
};

type CompareValueProps = {
    label: string;
    value: number | null;
    otherValue: number | null;
    unit: string;
    prefix?: string;
};

// 비교 값 한 줄 (값이 없으면 "-", 상대 책보다 크면 차이를 함께 표시)
function CompareValue({ label, value, otherValue, unit, prefix = "" }: CompareValueProps) {
    const isLarger = value !== null && otherValue !== null && value > otherValue;

    return (
        <div className={`${styles.value} ${isLarger ? styles.larger : ""}`}>
            <dt>{label}</dt>
            <dd>
                {value === null ? "-" : `${prefix}${value}${unit}`}
                {isLarger && ` (+${value - otherValue})`}
            </dd>
        </div>
    );
}

export default function BookInfo({ book1, book2, thickness1, thickness2 }: BookInfoProps) {
    // 두께는 소수점까지 추정한 값이므로 1mm 단위로 반올림하여 표시
    const roundedThickness1 = thickness1 === null ? null : Math.round(thickness1);
    const roundedThickness2 = thickness2 === null ? null : Math.round(thickness2);

    const columns = [
        { book: book1, otherBook: book2, thickness: roundedThickness1, otherThickness: roundedThickness2 },
        { book: book2, otherBook: book1, thickness: roundedThickness2, otherThickness: roundedThickness1 },
    ];
    const [firstColumn, secondColumn] = columns.map(({ book, otherBook, thickness, otherThickness }) => (
        <article className={styles.bookCol} key={book.itemId}>
            <h2 className={styles.titleText}>{book.title}</h2>
            <dl>
                <CompareValue label="가로" value={book.size.width} otherValue={otherBook.size.width} unit="mm" />
                <CompareValue label="세로" value={book.size.height} otherValue={otherBook.size.height} unit="mm" />
                <CompareValue label="두께" value={thickness} otherValue={otherThickness} unit="mm" prefix="약 " />
                <CompareValue label="무게" value={book.weight} otherValue={otherBook.weight} unit="g" />
                <CompareValue label="페이지수" value={book.pages} otherValue={otherBook.pages} unit="p" />
                <div className={styles.value}>
                    <dt>출판일</dt>
                    <dd>{book.publishDate}</dd>
                </div>
            </dl>
        </article>
    ));

    return (
        <>
            <section className={styles.booksInfoArea} aria-label="도서 정보 비교">
                {firstColumn}

                <div className={styles.labelCol} aria-hidden="true">
                    <p></p>
                    <p>가로</p>
                    <p>세로</p>
                    <p>두께</p>
                    <p>무게</p>
                    <p>페이지수</p>
                    <p>출판일</p>
                </div>

                {secondColumn}
            </section>
            <p className={styles.note}>두께는 책등 이미지 비율로 추정한 값입니다.</p>
        </>
    );
}
