import { revalidateTag, unstable_cache } from "next/cache";
import { admin } from "@/lib/firebase/firebaseAdmin";
import { Quote, QuoteInput } from "@/types/quote";

// Firestore quotes 컬렉션
// - 문서 하나가 글귀 하나이고, 작성자 이름과 책 정보를 함께 담아 목록을 한 번의 조회로 표시
// - isPublic이 true인 글귀만 커뮤니티와 도서 상세에 노출
const PUBLIC_QUOTES_TAG = "public-quotes";

const quotesRef = () => admin.firestore().collection("quotes");

function toQuotes(snapshot: FirebaseFirestore.QuerySnapshot): Quote[] {
    const quotes = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            id: doc.id,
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
    });

    // 최신 글귀가 먼저 오도록 정렬
    return quotes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// 공개된 글귀 목록 조회 (itemId를 주면 그 책의 글귀만)
// 조회 결과를 보관해 두고, 새 글귀가 작성되면 createQuote에서 보관분을 비움
export const getPublicQuotes = unstable_cache(
    async (itemId?: string): Promise<Quote[]> => {
        const publicQuotes = quotesRef().where("isPublic", "==", true);
        const query = itemId ? publicQuotes.where("itemId", "==", itemId) : publicQuotes;

        return toQuotes(await query.get());
    },
    ["public-quotes"],
    { tags: [PUBLIC_QUOTES_TAG] }
);

// 사용자가 남긴 글귀 조회 (비공개 포함, itemId를 주면 그 책의 글귀만)
export async function getUserQuotes(uid: string, itemId?: string): Promise<Quote[]> {
    const userQuotes = quotesRef().where("uid", "==", uid);
    const query = itemId ? userQuotes.where("itemId", "==", itemId) : userQuotes;

    return toQuotes(await query.get());
}

export async function createQuote(
    author: { uid: string; name: string | null; userImage: string | null },
    input: QuoteInput
) {
    await quotesRef().add({
        uid: author.uid,
        authorName: author.name ?? "이름 없음",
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
