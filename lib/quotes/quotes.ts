import { revalidateTag, unstable_cache } from "next/cache";
import { admin } from "@/lib/firebase/firebaseAdmin";
import { Quote, QuoteEdit, QuoteInput } from "@/types/quote";
import { SessionUser } from "@/types/user";

// Firestore quotes 컬렉션
// - 문서 하나가 글귀 하나이고, 작성자 이름과 책 정보를 함께 담아 목록을 한 번의 조회로 표시
// - isPublic이 true인 글귀만 커뮤니티와 도서 상세에 노출
export const PUBLIC_QUOTES_TAG = "public-quotes";
// Firestore가 한 번에 쓸 수 있는 문서 수
const MAX_BATCH_SIZE = 500;

const quotesRef = () => admin.firestore().collection("quotes");

export function toQuote(id: string, data: FirebaseFirestore.DocumentData): Quote {
    return {
        id,
        uid: data.uid,
        itemId: data.itemId,
        bookTitle: data.bookTitle,
        bookAuthor: data.bookAuthor,
        cover: data.cover,
        page: data.page,
        text: data.text,
        isPublic: data.isPublic,
        authorName: data.authorName,
        authorImage: data.authorImage,
        createdAt: data.createdAt.toDate().toISOString(),
    };
}

function toQuotes(snapshot: FirebaseFirestore.QuerySnapshot): Quote[] {
    const quotes = snapshot.docs.map((doc) => toQuote(doc.id, doc.data()));

    // 최신 글귀가 먼저 오도록 정렬
    return quotes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// 공개된 글귀 목록 조회 (itemId를 주면 그 책의 글귀만)
// 조회 결과를 보관해 두고, 공개 글귀가 추가·수정·삭제되면 보관분을 비움
export const getPublicQuotes = unstable_cache(
    async (itemId?: string): Promise<Quote[]> => {
        const publicQuotes = quotesRef().where("isPublic", "==", true);
        const query = itemId ? publicQuotes.where("itemId", "==", itemId) : publicQuotes;

        return toQuotes(await query.get());
    },
    // 보관하는 값의 형태가 바뀌면 예전에 보관한 값을 쓰지 않도록 이름도 바꿔야 함
    ["public-quotes-with-uid"],
    { tags: [PUBLIC_QUOTES_TAG] }
);

// 사용자가 남긴 글귀 조회 (비공개 포함, itemId를 주면 그 책의 글귀만)
export async function getUserQuotes(uid: string, itemId?: string): Promise<Quote[]> {
    const userQuotes = quotesRef().where("uid", "==", uid);
    const query = itemId ? userQuotes.where("itemId", "==", itemId) : userQuotes;

    return toQuotes(await query.get());
}

// 내가 남긴 글귀 한 건 조회 (없거나 다른 사람의 글귀면 null)
export async function getUserQuote(uid: string, quoteId: string): Promise<Quote | null> {
    const quote = (await quotesRef().doc(quoteId).get()).data();
    return quote?.uid === uid ? toQuote(quoteId, quote) : null;
}

export async function createQuote(
    author: SessionUser,
    input: QuoteInput
) {
    await quotesRef().add({
        uid: author.uid,
        authorName: author.nickname,
        authorImage: author.userImage,
        itemId: input.itemId,
        bookTitle: input.bookTitle,
        bookAuthor: input.bookAuthor,
        cover: input.cover,
        page: input.page,
        text: input.text,
        isPublic: input.isPublic,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // 커뮤니티, 도서 상세, 메인의 글귀가 다음 방문부터 새로 조회되도록 함
    if (input.isPublic) revalidateTag(PUBLIC_QUOTES_TAG);
}

// 내가 남긴 글귀 수정 (없거나 다른 사람의 글귀면 false)
export async function updateQuote(uid: string, quoteId: string, edit: QuoteEdit): Promise<boolean> {
    const quote = await getUserQuote(uid, quoteId);
    if (!quote) return false;

    await quotesRef().doc(quoteId).update({ page: edit.page, text: edit.text, isPublic: edit.isPublic });
    // 공개에서 비공개로 바꿔도 커뮤니티에서 바로 빠져야 하므로 수정 전후를 모두 확인
    if (quote.isPublic || edit.isPublic) revalidateTag(PUBLIC_QUOTES_TAG);
    return true;
}

// 내가 남긴 글귀 삭제 (없거나 다른 사람의 글귀면 false)
export async function deleteQuote(uid: string, quoteId: string): Promise<boolean> {
    const quote = await getUserQuote(uid, quoteId);
    if (!quote) return false;

    await quotesRef().doc(quoteId).delete();
    if (quote.isPublic) revalidateTag(PUBLIC_QUOTES_TAG);
    return true;
}

// 닉네임이나 프로필 사진이 바뀌면 이미 쓴 글귀에 복사해 둔 작성자 정보도 함께 변경
export async function updateQuoteAuthor(uid: string, author: { authorName?: string; authorImage?: string | null }) {
    const { docs } = await quotesRef().where("uid", "==", uid).get();

    for (let start = 0; start < docs.length; start += MAX_BATCH_SIZE) {
        const batch = admin.firestore().batch();
        docs.slice(start, start + MAX_BATCH_SIZE).forEach((doc) => batch.update(doc.ref, author));
        await batch.commit();
    }

    if (docs.some((doc) => doc.data().isPublic)) revalidateTag(PUBLIC_QUOTES_TAG);
}
