import { Quote } from "@/types/quote";

export interface QuoteCardProps {
    quote: Quote;
    // 책 정보(표지, 제목) 표시 여부 - 도서 상세처럼 이미 어떤 책인지 아는 화면에서는 숨김
    showBook?: boolean;
}
