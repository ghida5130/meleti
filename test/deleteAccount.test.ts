import { unlinkKakao } from "@/lib/auth/kakao";
import { deleteAccount } from "@/lib/users/deleteAccount";

// 문서를 메모리에 담아 두는 Firestore 대역 (키: 문서 경로)
const mockDocs = new Map<string, Record<string, unknown>>();
const mockDeleteFiles = jest.fn();
const mockDeleteUser = jest.fn();

jest.mock("next/cache", () => ({ revalidateTag: jest.fn(), unstable_cache: (load: unknown) => load }));
jest.mock("@/lib/auth/kakao", () => ({ unlinkKakao: jest.fn() }));
jest.mock("@/lib/firebase/firebaseAdmin", () => {
    const toRef = (path: string) => ({
        id: path.split("/").pop(),
        path,
        get: async () => ({ data: () => mockDocs.get(path) }),
        update: async (data: Record<string, unknown>) => mockDocs.set(path, { ...mockDocs.get(path), ...data }),
        listCollections: async () =>
            Array.from(new Set(Array.from(mockDocs.keys())
                .filter((key) => key.startsWith(`${path}/`))
                .map((key) => key.split("/").slice(0, 3).join("/"))
            )).map((collectionPath) => ({ path: collectionPath })),
    });
    const firestore = () => ({
        collection: (name: string) => ({
            doc: (id: string) => toRef(`${name}/${id}`),
            where: (field: string, _: string, value: unknown) => ({
                get: async () => ({
                    docs: Array.from(mockDocs.keys())
                        .filter((key) => key.startsWith(`${name}/`) && mockDocs.get(key)?.[field] === value)
                        .map((key) => ({ ref: toRef(key) })),
                }),
            }),
        }),
        batch: () => {
            const paths: string[] = [];
            return {
                delete: (ref: { path: string }) => paths.push(ref.path),
                commit: async () => paths.forEach((path) => mockDocs.delete(path)),
            };
        },
        recursiveDelete: async ({ path }: { path: string }) => {
            Array.from(mockDocs.keys()).filter((key) => key.startsWith(`${path}/`)).forEach((key) => mockDocs.delete(key));
        },
    });
    return {
        admin: {
            firestore,
            auth: () => ({ deleteUser: mockDeleteUser }),
            storage: () => ({ bucket: () => ({ deleteFiles: mockDeleteFiles }) }),
        },
    };
});

// 두 사람("a", "b")의 데이터를 똑같이 준비
function addUser(uid: string, other: string, user: Record<string, unknown> = {}) {
    mockDocs.set(`users/${uid}`, { uid, ...user });
    mockDocs.set(`users/${uid}/library/1`, { title: "책" });
    mockDocs.set(`users/${uid}/bookshelves/1`, { shelves: [] });
    mockDocs.set(`nicknames/nick-${uid}`, { uid });
    mockDocs.set(`quotes/quote-${uid}`, { uid, text: "글귀" });
    mockDocs.set(`reports/quote-${other}_${uid}`, { uid, quoteId: `quote-${other}` });
    mockDocs.set(`feedback/feedback-${uid}`, { uid, nickname: uid, email: `${uid}@example.com`, text: "의견" });
    mockDocs.set(`feedbackLimits/${uid}`, { count: 1 });
    mockDocs.set(`sessions/session-${uid}`, { uid });
}

beforeEach(() => {
    mockDocs.clear();
    jest.resetAllMocks();
    addUser("a", "b");
    addUser("b", "a");
});

test("내 데이터만 모두 지우고, 의견은 보낸 사람을 알 수 없게 남긴다", async () => {
    await deleteAccount("a");

    expect(Array.from(mockDocs.keys()).sort()).toEqual([
        "feedback/feedback-a",
        "feedback/feedback-b",
        "feedbackLimits/b",
        "nicknames/nick-b",
        "quotes/quote-b",
        "sessions/session-b",
        "users/b",
        "users/b/bookshelves/1",
        "users/b/library/1",
    ]);
    expect(mockDocs.get("feedback/feedback-a")).toEqual({ uid: null, nickname: null, email: null, text: "의견" });
    expect(mockDeleteFiles).toHaveBeenCalledWith({ prefix: "users/a/" });
    expect(mockDeleteUser).toHaveBeenCalledWith("a");
    expect(unlinkKakao).not.toHaveBeenCalled();
});

test("카카오 회원은 카카오 연결을 끊고 회원번호 문서도 지운다", async () => {
    mockDocs.set("users/a", { uid: "a", kakaoId: "123" });
    mockDocs.set("kakaoAccounts/123", { uid: "a" });
    await deleteAccount("a");

    expect(unlinkKakao).toHaveBeenCalledWith("123");
    expect(mockDeleteUser).not.toHaveBeenCalled();
    expect(mockDocs.has("kakaoAccounts/123")).toBe(false);
    expect(mockDocs.has("users/a")).toBe(false);
});

test("카카오 연결을 끊지 못하면 아무것도 지우지 않는다", async () => {
    mockDocs.set("users/a", { uid: "a", kakaoId: "123" });
    jest.mocked(unlinkKakao).mockRejectedValue(new Error());
    const count = mockDocs.size;

    await expect(deleteAccount("a")).rejects.toThrow();
    expect(mockDocs.size).toBe(count);
    expect(mockDeleteFiles).not.toHaveBeenCalled();
});

test("중간에 실패하면 회원과 세션이 남아 다시 시도할 수 있다", async () => {
    mockDeleteUser.mockRejectedValueOnce(new Error());
    await expect(deleteAccount("a")).rejects.toThrow();
    expect(mockDocs.has("users/a")).toBe(true);
    expect(mockDocs.has("sessions/session-a")).toBe(true);

    mockDeleteUser.mockRejectedValueOnce({ code: "auth/user-not-found" });
    await deleteAccount("a");
    expect(mockDocs.has("users/a")).toBe(false);
});
