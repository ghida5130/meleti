import { FEEDBACK_MAX_LENGTH, FEEDBACK_TYPES, FeedbackInput } from "@/types/feedback";

const EMAIL_MAX_LENGTH = 254;

// 화면에서 보낸 의견을 확인하고 저장할 값만 골라 반환 (올바르지 않으면 null)
export function parseFeedbackInput(input: Partial<FeedbackInput> | null): FeedbackInput | null {
    const type = FEEDBACK_TYPES.find((feedbackType) => feedbackType === input?.type);
    if (!type || typeof input?.text !== "string") return null;

    const text = input.text.trim();
    if (!text || text.length > FEEDBACK_MAX_LENGTH) return null;

    if (input.email === null) return { type, text, email: null };
    if (typeof input.email !== "string") return null;

    const email = input.email.trim();
    if (email.length > EMAIL_MAX_LENGTH || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
    return { type, text, email };
}
