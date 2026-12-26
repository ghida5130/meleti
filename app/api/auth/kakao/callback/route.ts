import { NextRequest, NextResponse } from "next/server";
import { fetchKakaoId, getKakaoRedirectUri } from "@/lib/auth/kakao";
import { clearKakaoStateCookie, KAKAO_STATE_COOKIE } from "@/lib/auth/kakaoState";
import { createSession, setSessionCookie } from "@/lib/auth/session";
import { findOrCreateKakaoUser } from "@/lib/users/kakaoUser";

export const dynamic = "force-dynamic";

// 카카오 로그인 화면에서 돌아오는 주소
export async function GET(req: NextRequest) {
    const response = await login(req);
    clearKakaoStateCookie(response);
    return response;
}

async function login(req: NextRequest): Promise<NextResponse> {
    const { origin, searchParams } = req.nextUrl;

    // 사용자가 로그인을 취소한 경우는 실패로 안내하지 않음
    if (searchParams.get("error") === "access_denied") return NextResponse.redirect(`${origin}/login`);

    try {
        const code = searchParams.get("code");
        const state = req.cookies.get(KAKAO_STATE_COOKIE)?.value;
        if (!code || !state || state !== searchParams.get("state")) throw new Error("로그인 요청이 올바르지 않습니다");

        const kakaoId = await fetchKakaoId(code, getKakaoRedirectUri(origin));
        const uid = await findOrCreateKakaoUser(kakaoId);
        const response = NextResponse.redirect(`${origin}/`);
        setSessionCookie(response, await createSession(uid));
        return response;
    } catch (error) {
        console.error("카카오 로그인 실패:", error);
        return NextResponse.redirect(`${origin}/login?error=kakao`);
    }
}
