"use client";

import Image from "next/image";
import Link from "next/link";
import styles from "./bookshelf.module.scss";
import { BookshelfBookPopupProps } from "@/types/props/bookshelf";
import { READING_STATUS, UsersBookInfo } from "@/types/library";
import { Quote } from "@/types/quote";
import { useSecureGetQuery } from "@/hooks/queries/useSecureGetQuery";
import { formatThickness } from "@/utils/book/bookshelfBook";

// 독서 상태와 그 상태에서 알 수 있는 기록을 한 줄로 표시
function getRecordText({ status, finishedAt, readPage, totalPages }: UsersBookInfo): string {
    if (status === READING_STATUS.finished && finishedAt) {
        return `${new Date(finishedAt).toLocaleDateString("ko-KR")} 완독`;
    }
    if (status === READING_STATUS.reading || status === READING_STATUS.stopped) {
        return `${status} · ${readPage} / ${totalPages}쪽`;
    }
    return `${status} · ${totalPages}쪽`;
}

// 3D 책장에서 꺼낸 책의 정보 팝업 (크기, 독서 기록, 최근 글귀)
export default function BookshelfBookPopup({ book, onClose }: BookshelfBookPopupProps) {
    const { data: quotes = [] } = useSecureGetQuery<Quote[]>(`/api/users/quotes?itemId=${book.id}`);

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
                <p>{getRecordText(book)}</p>
                {quotes.length > 0 && <blockquote>{quotes[0].text}</blockquote>}
                <Link href={`/myshelf/detail/${book.id}`}>상세 보기</Link>
            </div>
            <button type="button" aria-label="도서 정보 닫기" onClick={onClose}>
                ✕
            </button>
        </div>
    );
}
