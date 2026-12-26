import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth/session";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { createReport } from "@/lib/reports/reports";
import { REPORT_REASONS } from "@/types/report";

// 글귀 신고
// req: 신고 사유 (reason)
export async function POST(req: NextRequest, { params }: { params: { quoteId: string } }) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifySession(req, true);
        if (session instanceof Response) return session;

        const input = await req.json();
        if (!REPORT_REASONS.includes(input?.reason)) {
            return NextResponse.json({ error: "신고 사유가 올바르지 않습니다" }, { status: 400 });
        }

        const reportError = await createReport(session.uid, params.quoteId, input.reason);
        if (reportError) return NextResponse.json({ error: reportError }, { status: 409 });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("글귀 신고 실패:", error);
        return NextResponse.json({ error: "신고를 접수하지 못했습니다" }, { status: 500 });
    }
}
