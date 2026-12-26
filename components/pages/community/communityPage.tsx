import Image from "next/image";
import Link from "next/link";
import styles from "./communityPage.module.scss";
import { getPublicQuotes } from "@/lib/quotes/quotes";

// public
import newPostIcon from "@/public/community/newPost.svg";

// components
import PageTitle from "@/components/ui/pageTitle";
import QuoteCard from "@/components/quote/quoteCard";
import ReportQuoteButton from "@/components/quote/reportQuoteButton";

// 다른 사람들이 공개한 글귀를 최신순으로 모아 보는 화면
export default async function CommunityPage() {
    const quotes = await getPublicQuotes();

    return (
        <div className={styles.wrap}>
            <PageTitle title="커뮤니티">
                <Link href="/community/post/quote/create" className={styles.newPostButton}>
                    <Image src={newPostIcon} alt="" width={14} />새 글귀
                </Link>
            </PageTitle>
            <p className={styles.description}>책에서 건져 올린 문장들을 함께 읽어요.</p>

            {quotes.length ? (
                <ul className={styles.quoteList}>
                    {quotes.map((quote) => (
                        <li key={quote.id}>
                            <QuoteCard quote={quote} actions={<ReportQuoteButton quoteId={quote.id} />} />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className={styles.empty}>아직 올라온 글귀가 없습니다. 첫 글귀를 남겨 보세요.</p>
            )}
        </div>
    );
}
