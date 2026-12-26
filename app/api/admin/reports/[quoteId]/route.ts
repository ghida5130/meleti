import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/auth/admin";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { resolveReports } from "@/lib/reports/reports";

// 한 글귀에 들어온 신고 처리 (관리자)
// req: 처리 결과 (decision - delete: 글귀 삭제, keep: 유지)
export async function PATCH(req: NextRequest, { params }: { params: { quoteId: string } }) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifyAdmin(req);
        if (session instanceof Response) return session;

        const input = await req.json();
        if (input?.decision !== "delete" && input?.decision !== "keep") {
            return NextResponse.json({ error: "처리 결과가 올바르지 않습니다" }, { status: 400 });
        }

        await resolveReports(params.quoteId, input.decision);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("신고 처리 실패:", error);
        return NextResponse.json({ error: "신고를 처리하지 못했습니다" }, { status: 500 });
    }
}
