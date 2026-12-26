import { admin } from "@/lib/firebase/firebaseAdmin";
import { generateNickname, toNicknameKey } from "@/utils/user/nickname";

// Firestore nicknames 컬렉션
// - 문서 ID가 닉네임(toNicknameKey)이고 내용은 사용 중인 사용자의 uid
// - 같은 ID의 문서는 하나만 있을 수 있으므로, 이 문서를 차지한 사람만 그 닉네임을 쓸 수 있음
const MAX_GENERATE_COUNT = 10;

const userRef = (uid: string) => admin.firestore().collection("users").doc(uid);
const nicknameRef = (nickname: string) => admin.firestore().collection("nicknames").doc(toNicknameKey(nickname));

// 닉네임이 없는 사용자에게 겹치지 않는 닉네임을 지정 (이미 있으면 그대로 반환)
export async function assignRandomNickname(uid: string): Promise<string> {
    for (let count = 0; count < MAX_GENERATE_COUNT; count++) {
        const candidate = generateNickname();

        const nickname = await admin.firestore().runTransaction(async (transaction) => {
            const user = await transaction.get(userRef(uid));
            const currentNickname = user.data()?.nickname;
            if (typeof currentNickname === "string") return currentNickname;

            const owner = await transaction.get(nicknameRef(candidate));
            if (owner.exists) return null;

            transaction.set(nicknameRef(candidate), { uid });
            transaction.update(userRef(uid), { nickname: candidate });
            return candidate;
        });

        if (nickname) return nickname;
    }

    throw new Error("사용할 수 있는 닉네임을 찾지 못했습니다");
}

// 닉네임 변경 - 다른 사람이 쓰고 있으면 바꾸지 않고 false 반환
export async function changeNickname(uid: string, nickname: string): Promise<boolean> {
    return admin.firestore().runTransaction(async (transaction) => {
        const user = await transaction.get(userRef(uid));
        const owner = await transaction.get(nicknameRef(nickname));
        if (owner.exists && owner.data()?.uid !== uid) return false;

        const currentNickname = user.data()?.nickname;
        if (typeof currentNickname === "string" && toNicknameKey(currentNickname) !== toNicknameKey(nickname)) {
            transaction.delete(nicknameRef(currentNickname));
        }
        transaction.set(nicknameRef(nickname), { uid });
        transaction.update(userRef(uid), { nickname });
        return true;
    });
}
