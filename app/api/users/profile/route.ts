import { NextRequest, NextResponse } from "next/server";
import { admin } from "@/lib/firebase/firebaseAdmin";
import { verifySession } from "@/lib/auth/session";
import { checkOrigin } from "@/lib/auth/checkOrigin";

const NAME_MAX_LENGTH = 20;

// 사용자 이름 변경
// req: 새 이름 (name)
// res: 변경된 이름
export async function POST(req: NextRequest) {
    const originError = checkOrigin(req);
    if (originError) return originError;
    try {
        const session = await verifySession(req, true);
        if (session instanceof Response) return session;

        const { name } = await req.json();
        const trimmedName = typeof name === "string" ? name.trim() : "";
        if (!trimmedName || trimmedName.length > NAME_MAX_LENGTH) {
            return NextResponse.json({ error: `이름은 1~${NAME_MAX_LENGTH}자로 입력해 주세요` }, { status: 400 });
        }

        await admin.firestore().collection("users").doc(session.uid).update({ name: trimmedName });
        return NextResponse.json({ name: trimmedName });
    } catch (error) {
        console.error("사용자 이름 변경 실패:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
