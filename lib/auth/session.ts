import { createHash, randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { admin } from "@/lib/firebase/firebaseAdmin";
import { DEMO_USER, DEMO_WRITE_MESSAGE } from "@/lib/demo/demoUser";
import { assignRandomNickname } from "@/lib/users/nickname";
import { updateQuoteAuthor } from "@/lib/quotes/quotes";
import { SessionUser } from "@/types/user";

export const SESSION_COOKIE = "meletiSession";
export const DEMO_SESSION = "demo";
const SESSION_AGE_SECONDS = 7 * 24 * 60 * 60;

function sessionId(token: string) {
    return createHash("sha256").update(token).digest("hex");
}

function readCookie(req: Pick<Request, "headers">): string | null {
    const cookie = req.headers.get("cookie") ?? "";
    const value = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${SESSION_COOKIE}=`));
    return value ? value.slice(SESSION_COOKIE.length + 1) : null;
}

export function setSessionCookie(response: NextResponse, token: string) {
    response.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: SESSION_AGE_SECONDS,
    });
    response.cookies.set("refreshToken", "", { path: "/", maxAge: 0 });
}

export function clearSessionCookie(response: NextResponse) {
    response.cookies.set(SESSION_COOKIE, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 0,
    });
    response.cookies.set("refreshToken", "", { path: "/", maxAge: 0 });
}

// users 문서를 화면에 보여 줄 사용자 정보로 변환
// - 닉네임 기능이 생기기 전에 가입한 사용자는 이때 닉네임을 받고, 이미 쓴 글귀의 실명과 소셜 사진도 바뀜
// - 프로필 사진은 직접 올린 것(userImagePath가 있는 것)만 사용하고 소셜 계정의 사진은 사용하지 않음
export async function toSessionUser(uid: string, user: FirebaseFirestore.DocumentData): Promise<SessionUser> {
    const userImage = user.userImagePath ? user.userImage : null;
    let nickname = user.nickname;
    if (!nickname) {
        nickname = await assignRandomNickname(uid);
        await updateQuoteAuthor(uid, { authorName: nickname, authorImage: userImage });
    }

    return { uid, nickname, email: user.email ?? null, userImage, isDemo: false };
}

export async function createSession(uid: string): Promise<string> {
    const token = randomBytes(32).toString("base64url");
    await admin.firestore().collection("sessions").doc(sessionId(token)).set({
        uid,
        expiresAt: admin.firestore.Timestamp.fromMillis(Date.now() + SESSION_AGE_SECONDS * 1000),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return token;
}

export async function deleteSession(req: Request) {
    const token = readCookie(req);
    if (token && /^[A-Za-z0-9_-]{43}$/.test(token)) {
        await admin.firestore().collection("sessions").doc(sessionId(token)).delete();
    }
}

// req: API 요청, 또는 서버 컴포넌트에서 읽은 headers()
export async function verifySession(req: Pick<Request, "headers">, write = false): Promise<SessionUser | Response> {
    const token = readCookie(req);
    if (!token) return NextResponse.json({ error: "로그인이 필요합니다" }, { status: 401 });
    if (token === DEMO_SESSION) {
        if (write) return NextResponse.json({ error: DEMO_WRITE_MESSAGE }, { status: 403 });
        return DEMO_USER;
    }
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
        const response = NextResponse.json({ error: "세션이 올바르지 않습니다" }, { status: 401 });
        clearSessionCookie(response);
        return response;
    }

    try {
        const sessionDoc = await admin.firestore().collection("sessions").doc(sessionId(token)).get();
        const session = sessionDoc.data();
        if (!sessionDoc.exists || !session || typeof session.uid !== "string" ||
            typeof session.expiresAt?.toMillis !== "function" || session.expiresAt.toMillis() <= Date.now()) {
            const response = NextResponse.json({ error: "세션이 만료되었습니다" }, { status: 401 });
            clearSessionCookie(response);
            return response;
        }
        const userDoc = await admin.firestore().collection("users").doc(session.uid).get();
        if (!userDoc.exists) {
            const response = NextResponse.json({ error: "사용자를 찾을 수 없습니다" }, { status: 401 });
            clearSessionCookie(response);
            return response;
        }
        return await toSessionUser(session.uid, userDoc.data() ?? {});
    } catch (error) {
        console.error("세션 조회 실패:", error);
        return NextResponse.json({ error: "세션 조회에 실패했습니다" }, { status: 500 });
    }
}
