import { revalidateTag } from "next/cache";
import { admin } from "@/lib/firebase/firebaseAdmin";
import { PUBLIC_QUOTES_TAG, toQuote } from "@/lib/quotes/quotes";
import { ReportDecision, ReportedQuote, ReportReason } from "@/types/report";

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

// 아직 처리하지 않은 신고를 글귀별로 묶어 조회 (먼저 들어온 신고부터)
export async function getOpenReports(): Promise<ReportedQuote[]> {
    const { docs } = await reportsRef().where("decision", "==", null).get();
    if (!docs.length) return [];

    const reports = docs
        .map((doc) => {
            const { quoteId, reason, text, createdAt } = doc.data();
            return { quoteId, reason, text, createdAt: createdAt.toDate().toISOString() };
        })
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    const quoteIds = Array.from(new Set(reports.map((report) => report.quoteId)));
    const quoteDocs = await admin.firestore().getAll(...quoteIds.map((id) => quotesRef().doc(id)));

    return quoteDocs.map((doc) => {
        const quote = doc.data();
        return {
            quoteId: doc.id,
            quote: quote ? toQuote(doc.id, quote) : null,
            reports: reports
                .filter((report) => report.quoteId === doc.id)
                .map(({ reason, text, createdAt }) => ({ reason, text, createdAt })),
        };
    });
}

// 한 글귀에 들어온 신고를 모두 처리 (delete면 글귀도 함께 삭제)
export async function resolveReports(quoteId: string, decision: ReportDecision) {
    await admin.firestore().runTransaction(async (transaction) => {
        const { docs } = await transaction.get(reportsRef().where("quoteId", "==", quoteId));
        docs.filter((doc) => doc.data().decision === null).forEach((doc) => {
            transaction.update(doc.ref, { decision, resolvedAt: admin.firestore.FieldValue.serverTimestamp() });
        });
        if (decision === "delete") transaction.delete(quotesRef().doc(quoteId));
    });

    if (decision === "delete") revalidateTag(PUBLIC_QUOTES_TAG);
}
