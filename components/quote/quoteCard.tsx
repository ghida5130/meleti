import Image from "next/image";
import Link from "next/link";
import styles from "./quoteCard.module.scss";
import { Quote } from "@/types/quote";
import defaultProfileImage from "@/public/mypage/defaultProfileImage.webp";

interface QuoteCardProps {
    quote: Quote;
    // 책 정보(표지, 제목) 표시 여부 - 도서 상세처럼 이미 어떤 책인지 아는 화면에서는 숨김
    showBook?: boolean;
}

// 글귀 한 건을 보여주는 카드 (커뮤니티, 도서 상세, 내가 쓴 글귀에서 함께 사용)
export default function QuoteCard({ quote, showBook = true }: QuoteCardProps) {
    const writtenDate = new Date(quote.createdAt).toLocaleDateString("ko-KR");

    return (
        <article className={styles.card}>
            <p className={styles.text}>{quote.text}</p>
            {showBook && (
                <Link href={`/book/${quote.itemId}`} className={styles.book}>
                    <Image src={quote.cover} alt="" width={36} height={52} className={styles.cover} />
                    <span className={styles.bookInfo}>
                        <span className={styles.bookTitle}>{quote.bookTitle}</span>
                        <span className={styles.bookAuthor}>{quote.bookAuthor}</span>
                    </span>
                </Link>
            )}
            <div className={styles.footer}>
                <Image
                    src={quote.authorImage ?? defaultProfileImage}
                    alt=""
                    width={22}
                    height={22}
                    className={styles.authorImage}
                />
                <span className={styles.authorName}>{quote.authorName}</span>
                <span>
                    {quote.page && `p.${quote.page} · `}
                    {writtenDate}
                </span>
                {!quote.isPublic && <span className={styles.privateBadge}>비공개</span>}
            </div>
        </article>
    );
}
