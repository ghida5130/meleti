import { getPublicQuotes } from "@/lib/quotes/quotes";
import SectionTitle from "@/components/ui/sectionTitle";
import QuoteCard from "@/components/quote/quoteCard";

const DAY_MS = 24 * 60 * 60 * 1000;

// 오늘의 글귀 - 공개된 글귀 중 하나를 날짜에 따라 골라 표시
export default async function TodayQuote() {
    const quotes = await getPublicQuotes();
    if (!quotes.length) return null;

    const quote = quotes[Math.floor(Date.now() / DAY_MS) % quotes.length];

    return (
        <section>
            <SectionTitle title="오늘의 글귀" moreHref="/community" />
            <QuoteCard quote={quote} />
        </section>
    );
}
