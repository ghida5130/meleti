import { revalidateTag } from "next/cache";
import { admin } from "@/lib/firebase/firebaseAdmin";
import { unlinkKakao } from "@/lib/auth/kakao";
import { PUBLIC_QUOTES_TAG } from "@/lib/quotes/quotes";

// Firestore가 한 번에 쓸 수 있는 문서 수
const MAX_BATCH_SIZE = 500;

type DocumentRef = FirebaseFirestore.DocumentReference;

async function deleteDocs(refs: DocumentRef[]) {
    for (let start = 0; start < refs.length; start += MAX_BATCH_SIZE) {
        const batch = admin.firestore().batch();
        refs.slice(start, start + MAX_BATCH_SIZE).forEach((ref) => batch.delete(ref));
        await batch.commit();
    }
}

// 컬렉션에서 field 값이 일치하는 문서 조회
async function findRefs(collection: string, field: string, value: string): Promise<DocumentRef[]> {
    const { docs } = await admin.firestore().collection(collection).where(field, "==", value).get();
    return docs.map((doc) => doc.ref);
}

// 내가 쓴 글귀와 그 글귀에 들어온 신고, 내가 한 신고를 삭제
async function deleteQuotesAndReports(uid: string) {
    const quoteRefs = await findRefs("quotes", "uid", uid);
    // 신고에는 글귀 내용이 복사되어 있으므로 함께 삭제
    const receivedReports = await Promise.all(quoteRefs.map((ref) => findRefs("reports", "quoteId", ref.id)));
    await deleteDocs([...receivedReports.flat(), ...(await findRefs("reports", "uid", uid))]);
    await deleteDocs(quoteRefs);
    revalidateTag(PUBLIC_QUOTES_TAG);
}

// 보낸 의견은 내용만 남기고 보낸 사람을 알 수 있는 값을 삭제
async function anonymizeFeedback(uid: string) {
    const refs = await findRefs("feedback", "uid", uid);
    await Promise.all(refs.map((ref) => ref.update({ uid: null, nickname: null, email: null })));
}

// Google, GitHub 로그인 계정 삭제 (다시 시도할 때 이미 지워져 있으면 성공으로 처리)
async function deleteAuthUser(uid: string) {
    try {
        await admin.auth().deleteUser(uid);
    } catch (error) {
        if ((error as { code?: string }).code !== "auth/user-not-found") throw error;
    }
}

// 회원 탈퇴 - 계정과 모든 기록을 바로 삭제
// - 중간에 실패해도 로그인한 채로 다시 시도할 수 있도록 users 문서와 세션을 마지막에 삭제
export async function deleteAccount(uid: string) {
    const db = admin.firestore();
    const userRef = db.collection("users").doc(uid);
    const kakaoId: string | undefined = (await userRef.get()).data()?.kakaoId;

    if (kakaoId) await unlinkKakao(kakaoId);

    await admin.storage().bucket().deleteFiles({ prefix: `users/${uid}/` });
    await deleteQuotesAndReports(uid);
    await anonymizeFeedback(uid);
    // 서재와 책장
    for (const collection of await userRef.listCollections()) await db.recursiveDelete(collection);
    if (!kakaoId) await deleteAuthUser(uid);

    await deleteDocs([
        db.collection("feedbackLimits").doc(uid),
        ...(await findRefs("nicknames", "uid", uid)),
        ...(kakaoId ? [db.collection("kakaoAccounts").doc(kakaoId)] : []),
        userRef,
    ]);
    await deleteDocs(await findRefs("sessions", "uid", uid));
}
