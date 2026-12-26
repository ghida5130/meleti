import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getKakaoLoginUrl, getKakaoRedirectUri } from "@/lib/auth/kakao";
import { setKakaoStateCookie } from "@/lib/auth/kakaoState";

export const dynamic = "force-dynamic";

// 카카오 로그인 화면으로 이동
export async function GET(req: NextRequest) {
    const { origin } = req.nextUrl;

    try {
        const state = randomBytes(32).toString("base64url");
        const response = NextResponse.redirect(getKakaoLoginUrl(getKakaoRedirectUri(origin), state));
        setKakaoStateCookie(response, state);
        return response;
    } catch (error) {
        console.error("카카오 로그인 시작 실패:", error);
        return NextResponse.redirect(`${origin}/login?error=kakao`);
    }
}
