"use client";

import { Quote } from "@/types/quote";
import { useUserData } from "@/hooks/redux/useUserData";
import QuoteActions from "./quoteActions";
import ReportQuoteButton from "./reportQuoteButton";

// 공개된 글귀의 버튼 (내 글귀면 수정·삭제, 다른 사람의 글귀면 신고)
export default function PublicQuoteActions({ quote }: { quote: Quote }) {
    const { uid } = useUserData();

    return quote.uid === uid ? <QuoteActions quote={quote} /> : <ReportQuoteButton quoteId={quote.id} />;
}
