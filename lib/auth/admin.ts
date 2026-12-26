import { NextResponse } from "next/server";
import { admin } from "@/lib/firebase/firebaseAdmin";
import { verifySession } from "@/lib/auth/session";
import { SessionUser } from "@/types/user";

// 관리자인지 확인 (관리자가 아니면 오류 응답)
// - users 문서의 isAdmin은 Firebase 콘솔에서만 직접 넣고, 이 값을 바꾸는 API는 만들지 않음
export async function verifyAdmin(req: Pick<Request, "headers">): Promise<SessionUser | Response> {
    const session = await verifySession(req);
    if (session instanceof Response) return session;

    const user = session.isDemo ? null : (await admin.firestore().collection("users").doc(session.uid).get()).data();
    if (user?.isAdmin !== true) return NextResponse.json({ error: "권한이 없습니다" }, { status: 403 });
    return session;
}
