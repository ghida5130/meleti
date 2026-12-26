import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth/session";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { createFeedback, DAILY_FEEDBACK_LIMIT } from "@/lib/feedback/feedback";
import { parseFeedbackInput } from "@/lib/feedback/feedbackInput";

// 의견 보내기 (둘러보기에서도 보낼 수 있음)
// req: 종류, 내용, 답변 받을 이메일 (type, text, email)
export async function POST(req: NextRequest) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifySession(req);
        if (session instanceof Response) return session;

        const input = parseFeedbackInput(await req.json());
        if (!input) return NextResponse.json({ error: "입력한 내용을 확인해 주세요" }, { status: 400 });

        // Vercel이 넣어 주는 접속자의 IP 주소 (로컬에서는 없음)
        const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
        if (!(await createFeedback(session, clientIp, input))) {
            const error = `의견은 하루에 ${DAILY_FEEDBACK_LIMIT}번까지 보낼 수 있습니다`;
            return NextResponse.json({ error }, { status: 429 });
        }
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("의견 저장 실패:", error);
        return NextResponse.json({ error: "의견을 보내지 못했습니다" }, { status: 500 });
    }
}
