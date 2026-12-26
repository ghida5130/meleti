"use client";

import Link from "next/link";
import styles from "./userQuotesPage.module.scss";
import { Quote } from "@/types/quote";
import { useSecureGetQuery } from "@/hooks/queries/useSecureGetQuery";
import Loading from "@/components/ui/loading";
import PageTitle from "@/components/ui/pageTitle";
import QuoteCard from "@/components/quote/quoteCard";
import QuoteActions from "@/components/quote/quoteActions";

// 내가 쓴 글귀를 공개 여부와 관계없이 모아 보는 화면
export default function UserQuotesPage() {
    const { data: quotes, isLoading, error } = useSecureGetQuery<Quote[]>("/api/users/quotes");

    if (isLoading) return <Loading />;
    if (error || !quotes) return <p className={styles.message}>글귀를 불러오지 못했습니다.</p>;

    return (
        <div className={styles.wrap}>
            <PageTitle title="내가 쓴 글귀">
                <Link href="/community/post/quote/create" className={styles.newButton}>
                    글귀 남기기
                </Link>
            </PageTitle>
            {quotes.length ? (
                <ul className={styles.quoteList}>
                    {quotes.map((quote) => (
                        <li key={quote.id}>
                            <QuoteCard quote={quote} actions={<QuoteActions quote={quote} />} />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className={styles.message}>아직 남긴 글귀가 없습니다.</p>
            )}
        </div>
    );
}
