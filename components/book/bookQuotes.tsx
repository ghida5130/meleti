import Link from "next/link";
import styles from "./book.module.scss";
import { getPublicQuotes } from "@/lib/quotes/quotes";
import SectionTitle from "@/components/ui/sectionTitle";
import QuoteCard from "@/components/quote/quoteCard";
import ReportQuoteButton from "@/components/quote/reportQuoteButton";

const MAX_QUOTES = 5;

// 도서 상세의 "이 책의 글귀" 구역 - 공개된 글귀를 최신순으로 표시
export default async function BookQuotes({ itemId }: { itemId: string }) {
    const quotes = await getPublicQuotes(itemId);

    return (
        <section className={styles.section}>
            <SectionTitle title="이 책의 글귀" />
            {quotes.length ? (
                <ul className={styles.quoteList}>
                    {quotes.slice(0, MAX_QUOTES).map((quote) => (
                        <li key={quote.id}>
                            <QuoteCard quote={quote} showBook={false} actions={<ReportQuoteButton quoteId={quote.id} />} />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className={styles.emptyQuote}>아직 남겨진 글귀가 없습니다. 첫 글귀를 남겨 보세요.</p>
            )}
            <Link href={`/community/post/quote/create?itemId=${itemId}`} className={styles.quoteButton}>
                글귀 남기기
            </Link>
        </section>
    );
}
