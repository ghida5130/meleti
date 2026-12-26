import { NextResponse } from "next/server";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { DEMO_SESSION, deleteSession, setSessionCookie } from "@/lib/auth/session";
import { DEMO_USER } from "@/lib/demo/demoUser";

export async function POST(req: Request) {
    const originError = checkOrigin(req);
    if (originError) return originError;

    try {
        await deleteSession(req);
        const response = NextResponse.json(DEMO_USER);
        setSessionCookie(response, DEMO_SESSION);
        return response;
    } catch (error) {
        console.error("둘러보기 시작 실패:", error);
        return NextResponse.json({ error: "둘러보기를 시작하지 못했습니다" }, { status: 500 });
    }
}
