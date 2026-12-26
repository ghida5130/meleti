import { Quote } from "./quote";

export const REPORT_REASONS = [
    "스팸·홍보",
    "욕설·혐오 표현",
    "개인정보 노출",
    "책과 관련 없는 내용",
    "기타",
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];

// 신고 처리 결과 - delete: 글귀 삭제, keep: 글귀를 그대로 두고 신고만 종료
export type ReportDecision = "delete" | "keep";

// 관리자 화면에 글귀별로 묶어 보여 주는 신고
export interface ReportedQuote {
    quoteId: string;
    // 지금의 글귀 (작성자가 이미 삭제했으면 null)
    quote: Quote | null;
    reports: {
        reason: ReportReason;
        // 신고할 당시의 문장 (신고 후 작성자가 고쳤을 수 있음)
        text: string;
        createdAt: string;
    }[];
}
