import { createHash } from "crypto";
import { admin } from "@/lib/firebase/firebaseAdmin";
import { Feedback, FeedbackInput } from "@/types/feedback";
import { SessionUser } from "@/types/user";

// 한 사람이 하루에 보낼 수 있는 의견 수
export const DAILY_FEEDBACK_LIMIT = 10;

// Firestore feedback 컬렉션 - 문서 하나가 의견 하나
const feedbackRef = () => admin.firestore().collection("feedback");

// 보낸 사람별 오늘 보낸 횟수 (Firestore feedbackLimits 컬렉션)
// - 회원은 uid로, 둘러보기는 모두 같은 사용자이므로 IP 주소로 구분
// - IP 주소는 그대로 저장하지 않고 해시로 바꿔 문서 ID로만 사용
function getLimitRef({ uid, isDemo }: SessionUser, clientIp: string) {
    const senderId = isDemo ? `demo_${createHash("sha256").update(clientIp).digest("hex")}` : uid;
    return admin.firestore().collection("feedbackLimits").doc(senderId);
}

// 의견 저장 (오늘 보낼 수 있는 횟수를 넘었으면 저장하지 않고 false)
export async function createFeedback(user: SessionUser, clientIp: string, input: FeedbackInput): Promise<boolean> {
    const limitRef = getLimitRef(user, clientIp);
    // 한국 시간 기준 오늘 날짜 (예: "2026-12-26")
    const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });

    return admin.firestore().runTransaction(async (transaction) => {
        const limit = (await transaction.get(limitRef)).data();
        const sentCount = limit?.date === today ? limit.count : 0;
        if (sentCount >= DAILY_FEEDBACK_LIMIT) return false;

        transaction.set(limitRef, { date: today, count: sentCount + 1 });
        transaction.set(feedbackRef().doc(), {
            ...input,
            uid: user.isDemo ? null : user.uid,
            nickname: user.isDemo ? null : user.nickname,
            isResolved: false,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return true;
    });
}

// 아직 확인하지 않은 의견 조회 (먼저 들어온 의견부터)
export async function getOpenFeedback(): Promise<Feedback[]> {
    const { docs } = await feedbackRef().where("isResolved", "==", false).get();

    return docs
        .map((doc) => {
            const { type, text, email, nickname, createdAt } = doc.data();
            return { id: doc.id, type, text, email, nickname, createdAt: createdAt.toDate().toISOString() };
        })
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

// 의견을 확인한 것으로 표시 (문서는 지우지 않음)
export async function resolveFeedback(feedbackId: string) {
    await feedbackRef().doc(feedbackId).update({
        isResolved: true,
        resolvedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
}
