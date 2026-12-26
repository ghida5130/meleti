import {
    generateNickname,
    isValidNickname,
    nicknameModifiers,
    nicknameNouns,
    normalizeNickname,
    toNicknameKey,
} from "@/utils/user/nickname";
import { assignRandomNickname, changeNickname } from "@/lib/users/nickname";

// 문서를 메모리에 담아 두는 Firestore 대역 (키: "컬렉션/문서 ID")
const mockDocs = new Map<string, Record<string, unknown>>();

jest.mock("@/lib/firebase/firebaseAdmin", () => {
    const transaction = {
        get: async (key: string) => ({ exists: mockDocs.has(key), data: () => mockDocs.get(key) }),
        set: (key: string, data: Record<string, unknown>) => mockDocs.set(key, data),
        update: (key: string, data: Record<string, unknown>) => mockDocs.set(key, { ...mockDocs.get(key), ...data }),
        delete: (key: string) => mockDocs.delete(key),
    };
    const firestore = () => ({
        collection: (name: string) => ({ doc: (id: string) => `${name}/${id}` }),
        runTransaction: (run: (value: typeof transaction) => unknown) => run(transaction),
    });
    return { admin: { firestore } };
});

beforeEach(() => {
    mockDocs.clear();
    mockDocs.set("users/a", {});
    mockDocs.set("users/b", {});
});

afterEach(() => jest.restoreAllMocks());

describe("닉네임 형식", () => {
    test("모든 단어 조합이 닉네임 규칙을 지킨다", () => {
        for (const modifier of nicknameModifiers) {
            for (const noun of nicknameNouns) {
                const nickname = `${modifier} ${noun} p.999`;
                expect([nickname, isValidNickname(nickname)]).toEqual([nickname, true]);
            }
        }
        expect(new Set(nicknameModifiers).size).toBe(nicknameModifiers.length);
        expect(new Set(nicknameNouns).size).toBe(nicknameNouns.length);
    });

    test("수식어, 명사, 쪽수로 닉네임을 만든다", () => {
        jest.spyOn(Math, "random").mockReturnValue(0);
        expect(generateNickname()).toBe("밑줄 긋는 고래 p.1");
    });

    test.each(["", "가", "가".repeat(21), ".고래", "고래/여우", "__고래__", "고래😀"])("%p은 사용할 수 없다", (nickname) => {
        expect(isValidNickname(nickname)).toBe(false);
    });

    test("띄어쓰기와 대소문자만 다르면 같은 닉네임이다", () => {
        expect(normalizeNickname("  책 읽는   Whale ")).toBe("책 읽는 Whale");
        expect(toNicknameKey("책 읽는 Whale")).toBe(toNicknameKey("책읽는 whale"));
    });
});

describe("닉네임 저장", () => {
    test("이미 쓰이는 닉네임이 나오면 다른 닉네임을 지정한다", async () => {
        mockDocs.set("nicknames/밑줄긋는고래p.1", { uid: "b" });
        jest.spyOn(Math, "random")
            .mockReturnValueOnce(0).mockReturnValueOnce(0).mockReturnValueOnce(0)
            .mockReturnValue(0.99);

        const nickname = await assignRandomNickname("a");

        expect(nickname).not.toBe("밑줄 긋는 고래 p.1");
        expect(mockDocs.get("users/a")).toEqual({ nickname });
        expect(mockDocs.get("nicknames/밑줄긋는고래p.1")).toEqual({ uid: "b" });
    });

    test("닉네임이 있으면 새로 지정하지 않는다", async () => {
        const nickname = await assignRandomNickname("a");
        expect(await assignRandomNickname("a")).toBe(nickname);
    });

    test("다른 사람의 닉네임으로는 바꿀 수 없다", async () => {
        await changeNickname("a", "책 고래");
        expect(await changeNickname("b", "책고래")).toBe(false);
        expect(mockDocs.get("users/b")).toEqual({});
    });

    test("바꾸기 전 닉네임은 다른 사람이 쓸 수 있다", async () => {
        await changeNickname("a", "책 고래");
        await changeNickname("a", "책 여우");
        expect(await changeNickname("b", "책 고래")).toBe(true);
    });

    test("내 닉네임의 띄어쓰기만 바꿀 수 있다", async () => {
        await changeNickname("a", "책 고래");
        expect(await changeNickname("a", "책고래")).toBe(true);
        expect(mockDocs.get("nicknames/책고래")).toEqual({ uid: "a" });
    });
});
