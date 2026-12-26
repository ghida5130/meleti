/** @jest-environment node */
import { NextRequest } from "next/server";
import { GET as startLogin } from "@/app/api/auth/kakao/route";
import { GET as finishLogin } from "@/app/api/auth/kakao/callback/route";
import { unlinkKakao } from "@/lib/auth/kakao";

// 문서를 메모리에 담아 두는 Firestore 대역 (키: 문서 경로)
const mockDocs = new Map<string, Record<string, unknown>>();

jest.mock("next/cache", () => ({ revalidateTag: jest.fn(), unstable_cache: (load: unknown) => load }));
jest.mock("@/lib/firebase/firebaseAdmin", () => {
    let nextId = 1;
    const doc = (path: string) => ({
        id: path.split("/").pop(),
        path,
        set: async (data: Record<string, unknown>) => mockDocs.set(path, data),
    });
    const transaction = {
        get: async (ref: { path: string }) => ({ data: () => mockDocs.get(ref.path) }),
        set: (ref: { path: string }, data: Record<string, unknown>) => mockDocs.set(ref.path, data),
    };
    const firestore = () => ({
        collection: (name: string) => ({ doc: (id = `auto${nextId++}`) => doc(`${name}/${id}`) }),
        runTransaction: (run: (value: typeof transaction) => unknown) => run(transaction),
    });
    firestore.FieldValue = { serverTimestamp: () => "now" };
    firestore.Timestamp = { fromMillis: (value: number) => value };
    return { admin: { firestore } };
});

const ORIGIN = "http://localhost:3000";
const fetchMock = jest.fn();

function mockKakaoResponses(...responses: { status?: number; body: unknown }[]) {
    responses.forEach(({ status = 200, body }) => fetchMock.mockResolvedValueOnce(Response.json(body, { status })));
}

function callback(query: string, state = "abc") {
    return finishLogin(
        new NextRequest(`${ORIGIN}/api/auth/kakao/callback?${query}`, { headers: { cookie: `kakaoLoginState=${state}` } })
    );
}

const getPaths = (name: string) => Array.from(mockDocs.keys()).filter((key) => key.startsWith(`${name}/`));

beforeEach(() => {
    mockDocs.clear();
    fetchMock.mockReset();
    global.fetch = fetchMock;
    process.env.KAKAO_REST_API_KEY = "rest";
    process.env.KAKAO_CLIENT_SECRET = "secret";
    process.env.KAKAO_ADMIN_KEY = "admin";
    jest.spyOn(console, "error").mockImplementation(() => {});
});

describe("카카오 로그인 시작", () => {
    test("같은 state를 카카오 주소와 쿠키에 넣는다", async () => {
        const response = await startLogin(new NextRequest(`${ORIGIN}/api/auth/kakao`));
        const url = new URL(response.headers.get("location") ?? "");

        expect(url.origin + url.pathname).toBe("https://kauth.kakao.com/oauth/authorize");
        expect(url.searchParams.get("redirect_uri")).toBe(`${ORIGIN}/api/auth/kakao/callback`);
        expect(url.searchParams.get("state")).toBe(response.cookies.get("kakaoLoginState")?.value);
    });

    test("키가 없으면 로그인 화면에서 실패를 안내한다", async () => {
        delete process.env.KAKAO_REST_API_KEY;
        const response = await startLogin(new NextRequest(`${ORIGIN}/api/auth/kakao`));
        expect(response.headers.get("location")).toBe(`${ORIGIN}/login?error=kakao`);
    });
});

describe("카카오에서 돌아온 뒤", () => {
    test("처음이면 가입하고, 다시 로그인하면 같은 회원으로 연결한다", async () => {
        for (let count = 0; count < 2; count++) {
            mockKakaoResponses({ body: { access_token: "token" } }, { body: { id: 1234567890 } });
            const response = await callback("code=code&state=abc");
            expect(response.headers.get("location")).toBe(`${ORIGIN}/`);
            expect(response.cookies.get("meletiSession")?.value).toHaveLength(43);
        }

        const [userPath, ...others] = getPaths("users");
        expect(others).toEqual([]);
        // 회원번호가 공개 글귀에 나가는 uid에 드러나지 않아야 함
        expect(userPath).not.toContain("1234567890");
        expect(mockDocs.get("kakaoAccounts/1234567890")).toEqual({ uid: userPath.split("/")[1] });
        expect(getPaths("sessions")).toHaveLength(2);
    });

    test.each(["code=code&state=other", "code=code", "state=abc"])("요청이 올바르지 않으면 거절한다 (%s)", async (query) => {
        const response = await callback(query);
        expect(response.headers.get("location")).toBe(`${ORIGIN}/login?error=kakao`);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    test("취소하면 실패 안내 없이 로그인 화면으로 돌아간다", async () => {
        const response = await callback("error=access_denied&state=abc");
        expect(response.headers.get("location")).toBe(`${ORIGIN}/login`);
    });

    test("카카오가 토큰을 주지 않으면 가입하지 않는다", async () => {
        mockKakaoResponses({ status: 400, body: { error_code: "KOE320" } });
        const response = await callback("code=code&state=abc");
        expect(response.headers.get("location")).toBe(`${ORIGIN}/login?error=kakao`);
        expect(mockDocs.size).toBe(0);
    });
});

describe("카카오 연결 끊기", () => {
    test("이미 연결이 끊긴 회원은 성공으로 처리한다", async () => {
        mockKakaoResponses({ status: 400, body: { code: -101 } });
        await expect(unlinkKakao("1")).resolves.toBeUndefined();
    });

    test("그 밖의 오류는 실패로 처리한다", async () => {
        mockKakaoResponses({ status: 401, body: { code: -401 } });
        await expect(unlinkKakao("1")).rejects.toThrow();
    });
});
