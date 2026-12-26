import { admin } from "@/lib/firebase/firebaseAdmin";
import { BookshelfData } from "@/types/bookshelf";
import { ReadingRecord, UsersBookInfo } from "@/types/library";
import { Yes24ItemLookupType } from "@/types/yes24";
import { estimateThickness, estimateThicknessByPages } from "@/utils/book/spineThickness";

// Firestore users/{uid}/library 컬렉션 - 문서 ID가 YES24 상품번호(itemId)
const libraryRef = (uid: string) => admin.firestore().collection("users").doc(uid).collection("library");

export function toLibraryBook(doc: FirebaseFirestore.DocumentSnapshot): UsersBookInfo {
    const data = doc.data() ?? {};
    const size = data.size ?? { width: null, height: null, thickness: null };
    const totalPages = data.totalPages ?? 0;
    return {
        id: doc.id,
        isbn13: data.isbn13 ?? null,
        addedAt: data.addedAt ?? "",
        cover: data.cover ?? "",
        finishedAt: data.finishedAt ?? null,
        quotes: data.quotes ?? [],
        readPage: data.readPage ?? 0,
        startedAt: data.startedAt ?? null,
        status: data.status ?? "",
        title: data.title ?? "",
        totalPages,
        size: { ...size, thickness: size.thickness ?? estimateThicknessByPages(totalPages) },
        isThicknessEstimated: size.thickness === null && totalPages > 0,
    };
}

export async function getLibraryBooks(uid: string): Promise<UsersBookInfo[]> {
    const snapshot = await libraryRef(uid).get();
    return snapshot.docs.map(toLibraryBook);
}

// 서재에 없는 책이면 null
export async function getLibraryBook(uid: string, itemId: string): Promise<UsersBookInfo | null> {
    const doc = await libraryRef(uid).doc(itemId).get();
    return doc.exists ? toLibraryBook(doc) : null;
}

// 서재에 새로 저장할 문서 내용
export function createLibraryData(book: Yes24ItemLookupType, spineRatio: number | null, record: ReadingRecord) {
    return {
        ...record,
        addedAt: admin.firestore.FieldValue.serverTimestamp(),
        isbn13: book.isbn13,
        title: book.title,
        totalPages: book.pages ?? 0,
        cover: book.cover,
        size: { ...book.size, thickness: estimateThickness(book.size.height, spineRatio) },
        quotes: [],
    };
}

// 서재에 책 추가 - 이미 있는 책이면 추가하지 않고 false 반환
export async function addLibraryBook(
    uid: string,
    book: Yes24ItemLookupType,
    spineRatio: number | null,
    record: ReadingRecord
): Promise<boolean> {
    const bookRef = libraryRef(uid).doc(String(book.itemId));

    return admin.firestore().runTransaction(async (transaction) => {
        const existing = await transaction.get(bookRef);
        if (existing.exists) return false;

        transaction.set(bookRef, createLibraryData(book, spineRatio, record));
        return true;
    });
}

// 독서 기록 수정
export async function updateLibraryBook(uid: string, itemId: string, record: ReadingRecord) {
    await libraryRef(uid).doc(itemId).update({ ...record });
}

// 서재에서 책 삭제 - 책장에 꽂혀 있으면 함께 빼고, 이 책에 남긴 글귀는 유지
// 서재에 없는 책이면 false 반환
export async function deleteLibraryBook(uid: string, itemId: string): Promise<boolean> {
    const bookRef = libraryRef(uid).doc(itemId);
    const bookshelvesRef = admin.firestore().collection("users").doc(uid).collection("bookshelves");

    return admin.firestore().runTransaction(async (transaction) => {
        const book = await transaction.get(bookRef);
        const bookshelves = await transaction.get(bookshelvesRef);
        if (!book.exists) return false;

        bookshelves.docs.forEach((doc) => {
            const shelves: BookshelfData["shelves"] = doc.data().shelves;
            if (!shelves.some(({ books }) => books.includes(itemId))) return;

            transaction.update(doc.ref, {
                shelves: shelves.map(({ books }) => ({ books: books.filter((id) => id !== itemId) })),
            });
        });
        transaction.delete(bookRef);
        return true;
    });
}
