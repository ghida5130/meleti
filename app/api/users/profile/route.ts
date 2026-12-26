import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth/session";
import { checkOrigin } from "@/lib/auth/checkOrigin";
import { changeNickname } from "@/lib/users/nickname";
import { updateQuoteAuthor } from "@/lib/quotes/quotes";
import { NICKNAME_RULE_MESSAGE, isValidNickname, normalizeNickname } from "@/utils/user/nickname";

// 닉네임 변경 (이미 쓴 글귀의 작성자 이름도 함께 변경)
// req: 새 닉네임 (nickname)
// res: 변경된 닉네임
export async function POST(req: NextRequest) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifySession(req, true);
        if (session instanceof Response) return session;

        const body = await req.json();
        const nickname = typeof body.nickname === "string" ? normalizeNickname(body.nickname) : "";
        if (!isValidNickname(nickname)) {
            return NextResponse.json({ error: NICKNAME_RULE_MESSAGE }, { status: 400 });
        }

        const isChanged = await changeNickname(session.uid, nickname);
        if (!isChanged) return NextResponse.json({ error: "이미 사용 중인 닉네임입니다" }, { status: 409 });

        await updateQuoteAuthor(session.uid, { authorName: nickname });
        return NextResponse.json({ nickname });
    } catch (error) {
        console.error("닉네임 변경 실패:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
