export const FEEDBACK_TYPES = ["오류 신고", "기능 제안", "기타 의견"] as const;

export type FeedbackType = (typeof FEEDBACK_TYPES)[number];

export const FEEDBACK_MAX_LENGTH = 1000;

export type FeedbackInput = {
    type: FeedbackType;
    text: string;
    // 답변을 받을 이메일 (적지 않으면 null)
    email: string | null;
};

// 관리자 화면에 보여 주는 의견
export interface Feedback extends FeedbackInput {
    id: string;
    // 보낼 당시의 닉네임 (둘러보기에서 보냈으면 null)
    nickname: string | null;
    createdAt: string;
}
