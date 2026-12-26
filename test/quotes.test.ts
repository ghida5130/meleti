import { deleteQuote, updateQuote } from "@/lib/quotes/quotes";
import { parseQuoteEdit } from "@/lib/quotes/quoteEdit";
import { createReport, getOpenReports, resolveReports } from "@/lib/reports/reports";
import { QUOTE_MAX_LENGTH } from "@/types/quote";

type MockRef = { path: string; get: () => Promise<unknown> };

// 문서를 메모리에 담아 두는 Firestore 대역 (키: 문서 경로)
const mockDocs = new Map<string, Record<string, unknown>>();
const mockRevalidateTag = jest.fn();

jest.mock("next/cache", () => ({
    revalidateTag: (tag: string) => mockRevalidateTag(tag),
    unstable_cache: (run: unknown) => run,
}));

jest.mock("@/lib/firebase/firebaseAdmin", () => {
    const update = async (ref: { path: string }, data: Record<string, unknown>) => {
        mockDocs.set(ref.path, { ...mockDocs.get(ref.path), ...data });
    };
    const toRef = (path: string) => ({
        path,
        get: async () => ({ id: path.split("/").pop(), ref: toRef(path), exists: mockDocs.has(path), data: () => mockDocs.get(path) }),
        update: (data: Record<string, unknown>) => update({ path }, data),
        delete: async () => mockDocs.delete(path),
    });
    const collection = (name: string) => ({
        doc: (id: string) => toRef(`${name}/${id}`),
        where: (field: string, _: string, value: unknown) => ({
            get: async () => ({
                docs: await Promise.all(
                    Array.from(mockDocs.keys())
                        .filter((key) => key.startsWith(`${name}/`) && mockDocs.get(key)?.[field] === value)
                        .map((key) => toRef(key).get())
                ),
            }),
        }),
    });
    const transaction = {
        get: (ref: MockRef) => ref.get(),
        set: (ref: MockRef, data: Record<string, unknown>) => mockDocs.set(ref.path, data),
        update,
        delete: (ref: MockRef) => mockDocs.delete(ref.path),
    };
    const firestore = () => ({
        collection,
        getAll: (...refs: MockRef[]) => Promise.all(refs.map((ref) => ref.get())),
        runTransaction: (run: (value: typeof transaction) => unknown) => run(transaction),
    });
    firestore.FieldValue = { serverTimestamp: () => ({ toDate: () => new Date("2026-12-26") }) };
    return { admin: { firestore } };
});

const edit = { page: 10, text: "고친 문장", isPublic: true };

beforeEach(() => {
    mockDocs.clear();
    mockRevalidateTag.mockClear();
    const createdAt = { toDate: () => new Date("2026-12-01") };
    mockDocs.set("quotes/public", { uid: "a", itemId: "1", text: "공개 글귀", isPublic: true, createdAt });
    mockDocs.set("quotes/private", { uid: "a", itemId: "1", text: "비공개 글귀", isPublic: false, createdAt });
});

describe("글귀 수정과 삭제", () => {
    test("쪽수, 문장, 공개 여부만 받아들인다", () => {
        expect(parseQuoteEdit({ ...edit, text: "  고친 문장 ", itemId: "2", uid: "b" })).toEqual(edit);
        expect(parseQuoteEdit({ ...edit, page: null })).toEqual({ ...edit, page: null });
    });

    test.each([
        null,
        { ...edit, page: 0 },
        { ...edit, page: undefined },
        { ...edit, text: "   " },
        { ...edit, text: "가".repeat(QUOTE_MAX_LENGTH + 1) },
        { ...edit, isPublic: "true" },
    ])("잘못된 입력은 거절한다 (%#)", (input) => {
        expect(parseQuoteEdit(input)).toBeNull();
    });

    test("다른 사람의 글귀는 수정하거나 삭제할 수 없다", async () => {
        const before = mockDocs.get("quotes/public");
        expect(await updateQuote("b", "public", edit)).toBe(false);
        expect(await deleteQuote("b", "public")).toBe(false);
        expect(mockDocs.get("quotes/public")).toEqual(before);
    });

    test("공개에서 비공개로 바꿔도 공개 목록을 새로 조회하게 한다", async () => {
        expect(await updateQuote("a", "public", { ...edit, isPublic: false })).toBe(true);
        expect(mockDocs.get("quotes/public")).toMatchObject({ uid: "a", itemId: "1", text: "고친 문장", isPublic: false });
        expect(mockRevalidateTag).toHaveBeenCalledTimes(1);
    });

    test("비공개 글귀를 삭제하면 공개 목록은 그대로 둔다", async () => {
        expect(await deleteQuote("a", "private")).toBe(true);
        expect(mockDocs.has("quotes/private")).toBe(false);
        expect(mockRevalidateTag).not.toHaveBeenCalled();
    });
});

describe("글귀 신고", () => {
    test("한 사람은 한 글귀를 한 번만 신고할 수 있다", async () => {
        expect(await createReport("b", "public", "기타")).toBeNull();
        expect(await createReport("b", "public", "스팸·홍보")).toContain("이미 신고한");
        expect(await createReport("c", "public", "기타")).toBeNull();
    });

    test("내 글귀, 비공개 글귀, 없는 글귀는 신고할 수 없다", async () => {
        expect(await createReport("a", "public", "기타")).not.toBeNull();
        expect(await createReport("b", "private", "기타")).not.toBeNull();
        expect(await createReport("b", "none", "기타")).not.toBeNull();
        expect(await getOpenReports()).toEqual([]);
    });

    test("신고를 글귀별로 묶고, 고친 글귀도 신고 당시의 문장을 남긴다", async () => {
        await createReport("b", "public", "기타");
        await createReport("c", "public", "스팸·홍보");
        await updateQuote("a", "public", edit);

        const reported = await getOpenReports();
        expect(reported).toHaveLength(1);
        expect(reported[0].quote?.text).toBe("고친 문장");
        expect(reported[0].reports.map((report) => report.text)).toEqual(["공개 글귀", "공개 글귀"]);
    });

    test("문제 없음은 글귀를 남기고, 삭제는 글귀까지 지운다", async () => {
        await createReport("b", "public", "기타");
        await resolveReports("public", "keep");
        expect(mockDocs.has("quotes/public")).toBe(true);
        expect(await getOpenReports()).toEqual([]);

        await createReport("c", "public", "기타");
        await resolveReports("public", "delete");
        expect(mockDocs.has("quotes/public")).toBe(false);
        expect(mockDocs.get("reports/public_b")).toMatchObject({ decision: "keep" });
        expect(mockDocs.get("reports/public_c")).toMatchObject({ decision: "delete" });
    });
});
