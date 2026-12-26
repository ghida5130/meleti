import { NextResponse } from "next/server";

// 로그인을 시작한 브라우저와 카카오에서 돌아온 브라우저가 같은지 확인하는 값
// - 다른 사람이 만든 로그인 주소를 눌러 그 사람의 계정으로 로그인되는 것을 막음
export const KAKAO_STATE_COOKIE = "kakaoLoginState";
const STATE_AGE_SECONDS = 10 * 60;

export function setKakaoStateCookie(response: NextResponse, state: string) {
    setCookie(response, state, STATE_AGE_SECONDS);
}

export function clearKakaoStateCookie(response: NextResponse) {
    setCookie(response, "", 0);
}

function setCookie(response: NextResponse, value: string, maxAge: number) {
    response.cookies.set(KAKAO_STATE_COOKIE, value, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        // strict면 카카오에서 돌아올 때 쿠키가 전송되지 않음
        sameSite: "lax",
        path: "/api/auth/kakao",
        maxAge,
    });
}
