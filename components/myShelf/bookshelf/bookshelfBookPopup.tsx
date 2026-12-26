import Image from "next/image";
import Link from "next/link";
import styles from "./bookshelf.module.scss";
import { BookshelfBookPopupProps } from "@/types/props/bookshelf";
import { READING_STATUS, UsersBookInfo } from "@/types/library";
import { formatThickness } from "@/utils/book/bookshelfBook";

// 독서 상태와 읽은 쪽수 (예: "읽는 중인 책 · 120 / 376쪽")
function getStatusText({ status, readPage, totalPages }: UsersBookInfo): string {
    const isPartlyRead = status === READING_STATUS.reading || status === READING_STATUS.stopped;
    return `${status} · ${isPartlyRead ? `${readPage} / ` : ""}${totalPages}쪽`;
}

// 읽은 기간 (예: "2026. 12. 1. ~ 2026. 12. 20.", 날짜를 모두 모르면 null)
function getPeriodText({ startedAt, finishedAt }: UsersBookInfo): string | null {
    if (!startedAt && !finishedAt) return null;

    const [startDate, finishDate] = [startedAt, finishedAt].map((date) =>
        date ? new Date(date).toLocaleDateString("ko-KR") : ""
    );
    return `${startDate} ~ ${finishDate}`.trim();
}

// 3D 책장에서 꺼낸 책의 정보 팝업 (크기, 독서 기록)
export default function BookshelfBookPopup({ book, onClose }: BookshelfBookPopupProps) {
    const periodText = getPeriodText(book);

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
                    {book.size.width} × {book.size.height}mm · {formatThickness(book)}
                </p>
                {/* 3D 책장은 책등 이미지가 없어 두께를 추정한 책에 임시 책등을 사용 */}
                {book.isThicknessEstimated && <p>책등 이미지 없음 (임시 책등)</p>}
                <p>{getStatusText(book)}</p>
                {periodText && <p>{periodText}</p>}
                <Link href={`/myshelf/detail/${book.id}`}>상세 보기</Link>
            </div>
            <button type="button" aria-label="도서 정보 닫기" onClick={onClose}>
                ✕
            </button>
        </div>
    );
}
