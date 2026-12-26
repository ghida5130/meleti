import { NextRequest, NextResponse } from "next/server";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { clearSessionCookie, verifySession } from "@/lib/auth/session";
import { deleteAccount } from "@/lib/users/deleteAccount";

// 회원 탈퇴
export async function DELETE(req: NextRequest) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifySession(req, true);
        if (session instanceof Response) return session;

        await deleteAccount(session.uid);
        const response = NextResponse.json({ success: true });
        clearSessionCookie(response);
        return response;
    } catch (error) {
        console.error("회원 탈퇴 실패:", error);
        return NextResponse.json({ error: "탈퇴하지 못했습니다. 잠시 후 다시 시도해 주세요." }, { status: 500 });
    }
}
