import { QUOTE_MAX_LENGTH, QuoteEdit } from "@/types/quote";

// 요청 본문에서 쪽수, 문장, 공개 여부만 꺼냄 (올바르지 않으면 null)
export function parseQuoteEdit(input: Record<string, unknown> | null): QuoteEdit | null {
    if (!input) return null;

    const { page, text, isPublic } = input;
    if (page !== null && (typeof page !== "number" || !Number.isInteger(page) || page <= 0)) return null;
    if (typeof text !== "string" || !text.trim() || text.trim().length > QUOTE_MAX_LENGTH) return null;
    if (typeof isPublic !== "boolean") return null;

    return { page, text: text.trim(), isPublic };
}
