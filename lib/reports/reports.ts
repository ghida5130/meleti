import { admin } from "@/lib/firebase/firebaseAdmin";
import { ReportReason } from "@/types/report";

// Firestore reports 컬렉션
// - 문서 하나가 신고 하나이고, 문서 ID를 "글귀ID_신고자uid"로 만들어 한 글귀를 한 번만 신고할 수 있게 함
// - decision이 null이면 아직 처리하지 않은 신고
const reportsRef = () => admin.firestore().collection("reports");
const quotesRef = () => admin.firestore().collection("quotes");

// 공개된 글귀 신고 (신고할 수 없으면 그 이유, 저장했으면 null)
export async function createReport(uid: string, quoteId: string, reason: ReportReason): Promise<string | null> {
    const reportRef = reportsRef().doc(`${quoteId}_${uid}`);

    return admin.firestore().runTransaction(async (transaction) => {
        const quote = (await transaction.get(quotesRef().doc(quoteId))).data();
        if (!quote?.isPublic) return "이미 삭제되었거나 비공개로 바뀐 글귀입니다";
        if (quote.uid === uid) return "내가 남긴 글귀는 신고할 수 없습니다";
        if ((await transaction.get(reportRef)).exists) return "이미 신고한 글귀입니다";

        transaction.set(reportRef, {
            quoteId,
            uid,
            reason,
            text: quote.text,
            decision: null,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return null;
    });
}
