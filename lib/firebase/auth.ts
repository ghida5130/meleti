import {
    AuthProvider,
    GithubAuthProvider,
    GoogleAuthProvider,
    inMemoryPersistence,
    setPersistence,
    signInWithPopup,
    signOut,
} from "firebase/auth";
import { auth } from "@/lib/firebase/firebasedb";
import { SessionUser } from "@/types/user";

let clientAuthReady: Promise<void> | undefined;

export function prepareClientAuth(): Promise<void> {
    if (!clientAuthReady) {
        clientAuthReady = setPersistence(auth, inMemoryPersistence)
            .then(() => signOut(auth))
            .catch((error) => {
                clientAuthReady = undefined;
                throw error;
            });
    }
    return clientAuthReady;
}

export function signInWithGoogle(): Promise<SessionUser> {
    return signInWithProvider(new GoogleAuthProvider());
}

export function signInWithGithub(): Promise<SessionUser> {
    return signInWithProvider(new GithubAuthProvider());
}

export async function signInDemo(): Promise<SessionUser> {
    await prepareClientAuth();
    return requestLogin("/api/auth/login-demo");
}

export async function signout() {
    const res = await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    if (!res.ok) throw new Error("로그아웃에 실패했습니다");
    await signOut(auth);
}

// 소셜 로그인 창에서 받은 인증 정보로 서버 세션을 만들고, Firebase의 로그인 상태는 남기지 않음
async function signInWithProvider(provider: AuthProvider): Promise<SessionUser> {
    const { user } = await signInWithPopup(auth, provider);
    const idToken = await user.getIdToken();

    try {
        return await requestLogin("/api/auth/login", { idToken });
    } finally {
        await signOut(auth);
    }
}

// 로그인 API를 호출해 서버 세션을 만들고 사용자 정보를 반환
async function requestLogin(url: string, body?: { idToken: string }): Promise<SessionUser> {
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
}
