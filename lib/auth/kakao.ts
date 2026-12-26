// 카카오 REST API 호출 (서버 전용)
// - 이름, 이메일 같은 정보는 받지 않고 회원번호만 사용
const NOT_LINKED_ERROR_CODE = -101;

function getEnv(name: "KAKAO_REST_API_KEY" | "KAKAO_CLIENT_SECRET" | "KAKAO_ADMIN_KEY"): string {
    const value = process.env[name];
    if (!value) throw new Error(`${name} is missing`);
    return value;
}

// 카카오에 등록한 리다이렉트 URI와 정확히 같아야 함
export function getKakaoRedirectUri(origin: string): string {
    return `${origin}/api/auth/kakao/callback`;
}

// 카카오 로그인 화면 주소
export function getKakaoLoginUrl(redirectUri: string, state: string): string {
    const params = new URLSearchParams({
        response_type: "code",
        client_id: getEnv("KAKAO_REST_API_KEY"),
        redirect_uri: redirectUri,
        state,
    });
    return `https://kauth.kakao.com/oauth/authorize?${params}`;
}

// 로그인 화면에서 받은 인가 코드로 회원번호 조회 (토큰은 저장하지 않음)
export async function fetchKakaoId(code: string, redirectUri: string): Promise<string> {
    const tokenResponse = await fetch("https://kauth.kakao.com/oauth/token", {
        method: "POST",
        body: new URLSearchParams({
            grant_type: "authorization_code",
            client_id: getEnv("KAKAO_REST_API_KEY"),
            client_secret: getEnv("KAKAO_CLIENT_SECRET"),
            redirect_uri: redirectUri,
            code,
        }),
        cache: "no-store",
    });
    const token = await tokenResponse.json();
    if (!tokenResponse.ok) throw new Error(`카카오 토큰 발급 실패: ${token.error_code}`);

    const infoResponse = await fetch("https://kapi.kakao.com/v1/user/access_token_info", {
        headers: { Authorization: `Bearer ${token.access_token}` },
        cache: "no-store",
    });
    const info = await infoResponse.json();
    if (!infoResponse.ok || typeof info.id !== "number") throw new Error(`카카오 회원번호 조회 실패: ${info.code}`);
    return String(info.id);
}

// 카카오 계정과 meleti의 연결 끊기 (탈퇴할 때 반드시 호출해야 함)
// - 사용자가 카카오에서 이미 연결을 끊었으면 성공으로 처리
export async function unlinkKakao(kakaoId: string) {
    const response = await fetch("https://kapi.kakao.com/v1/user/unlink", {
        method: "POST",
        headers: { Authorization: `KakaoAK ${getEnv("KAKAO_ADMIN_KEY")}` },
        body: new URLSearchParams({ target_id_type: "user_id", target_id: kakaoId }),
        cache: "no-store",
    });
    if (response.ok) return;

    const { code } = await response.json();
    if (code !== NOT_LINKED_ERROR_CODE) throw new Error(`카카오 연결 끊기 실패: ${code}`);
}
