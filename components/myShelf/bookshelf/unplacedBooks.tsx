import Image from "next/image";
import styles from "./bookshelf.module.scss";
import { UnplacedBooksProps } from "@/types/props/bookshelf";

// 어느 책장에도 꽂지 않은 책 목록
export default function UnplacedBooks({ books, bookshelfIndex, isPlaceable, onSelect }: UnplacedBooksProps) {
    return (
        <section className={styles.section}>
            <h2>
                꽂지 않은 책 <span>{books.length}권</span>
            </h2>
            <p className={styles.guide}>책을 누르면 책장 {bookshelfIndex + 1}의 원하는 단에 꽂을 수 있습니다.</p>
            <div className={styles.libraryGrid}>
                {books.map((book) => (
                    <button
                        key={book.id}
                        type="button"
                        disabled={!isPlaceable(book.id)}
                        className={styles.libraryBook}
                        onClick={() => onSelect(book)}
                    >
                        <div className={styles.cover}>
                            <Image
                                src={book.cover}
                                alt={`${book.title} cover image`}
                                fill
                                sizes="120px"
                                style={{ objectFit: "cover", objectPosition: "top" }}
                            />
                            {!isPlaceable(book.id) && <span className={styles.unplaceable}>꽂을 수 없음</span>}
                        </div>
                        <p>{book.title}</p>
                    </button>
                ))}
            </div>
        </section>
    );
}
