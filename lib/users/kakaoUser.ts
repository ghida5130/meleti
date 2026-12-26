import { admin } from "@/lib/firebase/firebaseAdmin";

// Firestore kakaoAccounts 컬렉션
// - 문서 ID가 카카오 회원번호이고 내용은 그 회원의 uid
// - uid는 공개 글귀에 함께 나가므로 회원번호를 uid로 쓰지 않고 따로 연결
export async function findOrCreateKakaoUser(kakaoId: string): Promise<string> {
    const db = admin.firestore();
    const accountRef = db.collection("kakaoAccounts").doc(kakaoId);

    return db.runTransaction(async (transaction) => {
        const account = (await transaction.get(accountRef)).data();
        if (account) return account.uid;

        const userRef = db.collection("users").doc();
        transaction.set(accountRef, { uid: userRef.id });
        // 닉네임은 세션을 처음 확인할 때 toSessionUser에서 지정
        transaction.set(userRef, {
            uid: userRef.id,
            kakaoId,
            email: null,
            role: "user",
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return userRef.id;
    });
}
