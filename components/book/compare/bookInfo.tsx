import Image from "next/image";
import Link from "next/link";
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

type CompareRowProps = {
    label: string;
    values: [number | null, number | null];
    unit: string;
    prefix?: string;
};

// 숫자를 비교하는 한 줄 (값이 없으면 "-", 더 큰 쪽에 차이를 함께 표시)
function CompareRow({ label, values, unit, prefix = "" }: CompareRowProps) {
    const [value1, value2] = values;

    const renderCell = (value: number | null, otherValue: number | null) => {
        if (value === null) return <td>-</td>;
        const isLarger = otherValue !== null && value > otherValue;

        return (
            <td className={isLarger ? styles.larger : undefined}>
                {prefix}
                {value.toLocaleString()}
                {unit}
                {isLarger && <span className={styles.difference}>+{(value - otherValue).toLocaleString()}</span>}
            </td>
        );
    };

    return (
        <tr>
            <th scope="row">{label}</th>
            {renderCell(value1, value2)}
            {renderCell(value2, value1)}
        </tr>
    );
}

// 두 책의 크기와 기본 정보를 나란히 보여 주는 표
export default function BookInfo({ book1, book2, thickness1, thickness2 }: BookInfoProps) {
    const books = [book1, book2];
    // 두께는 소수점까지 추정한 값이므로 1mm 단위로 반올림하여 표시
    const roundedThickness1 = thickness1 === null ? null : Math.round(thickness1);
    const roundedThickness2 = thickness2 === null ? null : Math.round(thickness2);

    return (
        <section className={styles.wrap} aria-label="도서 정보 비교">
            <table className={styles.table}>
                <thead>
                    <tr>
                        <td />
                        {books.map((book) => (
                            <th scope="col" key={book.itemId}>
                                <Link href={`/book/${book.itemId}`} className={styles.book}>
                                    <Image src={book.cover} alt="" width={44} height={64} />
                                    <span className={styles.title}>{book.title}</span>
                                </Link>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    <CompareRow label="가로" values={[book1.size.width, book2.size.width]} unit="mm" />
                    <CompareRow label="세로" values={[book1.size.height, book2.size.height]} unit="mm" />
                    <CompareRow label="두께" values={[roundedThickness1, roundedThickness2]} unit="mm" prefix="약 " />
                    <CompareRow label="무게" values={[book1.weight, book2.weight]} unit="g" />
                    <CompareRow label="쪽수" values={[book1.pages, book2.pages]} unit="쪽" />
                    <tr>
                        <th scope="row">저자</th>
                        {books.map((book) => (
                            <td key={book.itemId}>{book.author.split("/")[0]}</td>
                        ))}
                    </tr>
                    <tr>
                        <th scope="row">출판사</th>
                        {books.map((book) => (
                            <td key={book.itemId}>{book.publisher}</td>
                        ))}
                    </tr>
                    <tr>
                        <th scope="row">출간일</th>
                        {books.map((book) => (
                            <td key={book.itemId}>{book.publishDate}</td>
                        ))}
                    </tr>
                </tbody>
            </table>
            <p className={styles.note}>
                더 큰 값은 색으로 표시하고 차이를 함께 적었습니다. 두께는 책등 이미지 비율로 추정한 값입니다.
            </p>
            <Link href={`/book/compare/select?base=${book1.itemId}`} className={styles.otherBookButton}>
                다른 책과 비교하기
            </Link>
        </section>
    );
}
