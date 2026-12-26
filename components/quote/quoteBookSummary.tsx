import Image from "next/image";
import styles from "./quoteForm.module.scss";
import { QuoteBookSummaryProps } from "@/types/props/quote";

// 글귀 입력 화면에서 선택된 책을 보여주는 부분
export default function QuoteBookSummary({ book, onChange }: QuoteBookSummaryProps) {
    return (
        <div className={styles.selectedBook}>
            <Image src={book.cover} alt="" width={48} height={70} />
            <div className={styles.selectedBookInfo}>
                <p className={styles.bookTitle}>{book.bookTitle}</p>
                <p className={styles.bookAuthor}>{book.bookAuthor}</p>
            </div>
            {onChange && (
                <button type="button" className={styles.changeButton} onClick={onChange}>
                    변경
                </button>
            )}
        </div>
    );
}
