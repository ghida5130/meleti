import { createFeedback, DAILY_FEEDBACK_LIMIT, getOpenFeedback, resolveFeedback } from "@/lib/feedback/feedback";
import { parseFeedbackInput } from "@/lib/feedback/feedbackInput";
import { FEEDBACK_MAX_LENGTH, FeedbackInput } from "@/types/feedback";
import { SessionUser } from "@/types/user";

// 문서를 메모리에 담아 두는 Firestore 대역 (키: 문서 경로)
const mockDocs = new Map<string, Record<string, unknown>>();

jest.mock("@/lib/firebase/firebaseAdmin", () => {
    let nextId = 1;
    const toDoc = (path: string) => ({ id: path.split("/").pop(), data: () => mockDocs.get(path) });
    const collection = (name: string) => ({
        doc: (id = `auto${nextId++}`) => ({
            path: `${name}/${id}`,
            update: async (data: Record<string, unknown>) => {
                mockDocs.set(`${name}/${id}`, { ...mockDocs.get(`${name}/${id}`), ...data });
            },
        }),
        where: (field: string, _: string, value: unknown) => ({
            get: async () => ({
                docs: Array.from(mockDocs.keys())
                    .filter((key) => key.startsWith(`${name}/`) && mockDocs.get(key)?.[field] === value)
                    .map(toDoc),
            }),
        }),
    });
    const transaction = {
        get: async (ref: { path: string }) => toDoc(ref.path),
        set: (ref: { path: string }, data: Record<string, unknown>) => mockDocs.set(ref.path, data),
    };
    const firestore = () => ({
        collection,
        runTransaction: (run: (value: typeof transaction) => unknown) => run(transaction),
    });
    firestore.FieldValue = { serverTimestamp: () => ({ toDate: () => new Date() }) };
    return { admin: { firestore } };
});

const input: FeedbackInput = { type: "기능 제안", text: "의견", email: null };
const member: SessionUser = { uid: "a", nickname: "책고래", email: "a@example.com", userImage: null, isDemo: false };
const visitor: SessionUser = { uid: "demo_user", nickname: "방문자", email: null, userImage: null, isDemo: true };

beforeEach(() => mockDocs.clear());
afterEach(() => jest.useRealTimers());

describe("의견 입력 확인", () => {
    test("앞뒤 공백을 지우고 정해진 값만 받아들인다", () => {
        const extra = { ...input, text: " 의견 ", email: " a@example.com ", isResolved: true };
        expect(parseFeedbackInput(extra)).toEqual({ ...input, email: "a@example.com" });
        expect(parseFeedbackInput(input)).toEqual(input);
    });

    test.each([
        null,
        { ...input, type: "칭찬" as FeedbackInput["type"] },
        { ...input, text: "   " },
        { ...input, text: "가".repeat(FEEDBACK_MAX_LENGTH + 1) },
        { ...input, email: "주소 아님" },
        { ...input, email: undefined },
    ])("잘못된 입력은 거절한다 (%#)", (value) => {
        expect(parseFeedbackInput(value)).toBeNull();
    });
});

describe("의견 저장", () => {
    test("하루 횟수를 넘으면 저장하지 않고, 다음 날 다시 보낼 수 있다", async () => {
        jest.useFakeTimers({ now: new Date("2026-12-26T14:00:00Z") });
        for (let i = 0; i < DAILY_FEEDBACK_LIMIT; i++) expect(await createFeedback(member, "1.1.1.1", input)).toBe(true);
        expect(await createFeedback(member, "2.2.2.2", input)).toBe(false);
        expect(await getOpenFeedback()).toHaveLength(DAILY_FEEDBACK_LIMIT);

        // 한국 시간으로 자정이 지난 시각
        jest.setSystemTime(new Date("2026-12-26T15:00:00Z"));
        expect(await createFeedback(member, "1.1.1.1", input)).toBe(true);
    });

    test("둘러보기는 IP 주소별로 횟수를 세고 주소를 그대로 저장하지 않는다", async () => {
        for (let i = 0; i < DAILY_FEEDBACK_LIMIT; i++) await createFeedback(visitor, "1.1.1.1", input);
        expect(await createFeedback(visitor, "1.1.1.1", input)).toBe(false);
        expect(await createFeedback(visitor, "2.2.2.2", input)).toBe(true);

        expect(JSON.stringify(Array.from(mockDocs))).not.toContain("1.1.1.1");
        expect((await getOpenFeedback())[0].nickname).toBeNull();
    });

    test("확인한 의견은 목록에서 빠지고 문서는 남는다", async () => {
        await createFeedback(member, "", input);
        const [feedback] = await getOpenFeedback();
        expect(feedback).toMatchObject({ ...input, nickname: "책고래" });

        await resolveFeedback(feedback.id);
        expect(await getOpenFeedback()).toEqual([]);
        expect(mockDocs.get(`feedback/${feedback.id}`)).toMatchObject({ isResolved: true, text: "의견" });
    });
});
