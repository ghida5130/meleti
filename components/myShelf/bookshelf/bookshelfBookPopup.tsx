import Image from "next/image";
import Link from "next/link";
import styles from "./bookshelf.module.scss";
import { BookshelfBookPopupProps } from "@/types/props/bookshelf";
import { formatThickness } from "@/utils/book/bookshelfBook";

// 3D 책장에서 꺼낸 책의 정보 팝업
export default function BookshelfBookPopup({ book, onClose }: BookshelfBookPopupProps) {
    return (
        <div className={styles.bookPopup} role="dialog" aria-label="도서 정보">
            <div className={styles.bookPopupCover}>
                <Image
                    src={book.cover}
                    alt={`${book.title} cover image`}
                    fill
                    sizes="60px"
                    style={{ objectFit: "cover", objectPosition: "top" }}
                />
            </div>
            <div className={styles.bookPopupText}>
                <p>{book.title}</p>
                <p>
                    가로 {book.size.width} × 세로 {book.size.height} × 두께 약{" "}
                    {formatThickness(book.size.thickness)}mm
                </p>
                <p>
                    {book.totalPages}쪽 · {book.status}
                </p>
                <Link href={`/myshelf/detail/${book.id}`}>상세 보기</Link>
            </div>
            <button type="button" aria-label="도서 정보 닫기" onClick={onClose}>
                ✕
            </button>
        </div>
    );
}
