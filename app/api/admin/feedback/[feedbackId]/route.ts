import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/auth/admin";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { resolveFeedback } from "@/lib/feedback/feedback";

// 의견을 확인한 것으로 표시 (관리자)
export async function PATCH(req: NextRequest, { params }: { params: { feedbackId: string } }) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifyAdmin(req);
        if (session instanceof Response) return session;

        await resolveFeedback(params.feedbackId);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("의견 확인 처리 실패:", error);
        return NextResponse.json({ error: "의견을 처리하지 못했습니다" }, { status: 500 });
    }
}
