import { ReactNode } from "react";
import { Quote, QuoteBook, QuoteEdit } from "@/types/quote";

export interface QuoteCardProps {
    quote: Quote;
    // 책 정보(표지, 제목) 표시 여부 - 도서 상세처럼 이미 어떤 책인지 아는 화면에서는 숨김
    showBook?: boolean;
    // 카드 아래에 붙는 버튼 (내 글귀는 수정·삭제, 다른 사람의 글귀는 신고)
    actions?: ReactNode;
}

export interface QuoteBookSummaryProps {
    book: QuoteBook;
    // 있으면 "변경" 버튼을 표시
    onChange?: () => void;
}

export interface QuoteFormProps {
    heading: string;
    // 처음에 채워 둘 값
    initialQuote: QuoteEdit;
    submitLabel: string;
    isPending: boolean;
    onSubmit: (quote: QuoteEdit) => void;
    // 책을 보여주거나 고르는 부분
    children: ReactNode;
}
