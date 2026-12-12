import { NextResponse } from "next/server";

export function checkOrigin(req: Request): Response | null {
    const origin = req.headers.get("origin");
    if (origin === new URL(req.url).origin) return null;

    // 개발 서버는 req.url을 실행 시 호스트(localhost)로 만들기 때문에, 실제 접속 주소인 Host 헤더와도 비교
    const host = req.headers.get("host");
    if (host && (origin === `http://${host}` || origin === `https://${host}`)) return null;

    return NextResponse.json({ error: "허용되지 않은 요청 출처입니다" }, { status: 403 });
}
