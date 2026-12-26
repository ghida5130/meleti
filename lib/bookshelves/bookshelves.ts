import { admin } from "@/lib/firebase/firebaseAdmin";
import { createLibraryData, toLibraryBook } from "@/lib/library/library";
import { BookshelfData, PlaceBookInput } from "@/types/bookshelf";
import { READING_STATUS } from "@/types/library";
import { Yes24ItemLookupType } from "@/types/yes24";
import { BOOKSHELF_COUNT, canAddToShelf, MAX_SHELF_INNER_WIDTH } from "@/utils/book/bookshelfLimits";
import { estimateThickness, estimateThicknessByPages } from "@/utils/book/spineThickness";

// Firestore users/{uid}/bookshelves 컬렉션 - 문서 ID가 책장 번호(1~3)
const userRef = (uid: string) => admin.firestore().collection("users").doc(uid);

// 저장한 적 없는 책장은 한 단짜리 빈 책장
function toBookshelves(snapshot: FirebaseFirestore.QuerySnapshot): BookshelfData[] {
    const bookshelves: BookshelfData[] = [];
    for (let number = 1; number <= BOOKSHELF_COUNT; number++) {
        const data = snapshot.docs.find((doc) => doc.id === String(number))?.data();
        bookshelves.push({
            material: data?.material ?? 0,
            shelves: data?.shelves ?? [{ books: [] }],
        });
    }
    return bookshelves;
}

// 책장 목록 조회
export async function getBookshelves(uid: string): Promise<BookshelfData[]> {
    return toBookshelves(await userRef(uid).collection("bookshelves").get());
}

// 책장 전체 저장 - 저장할 수 없으면 그 이유를 반환
// - 서재에 있고 크기를 아는 책만, 단의 폭을 넘지 않게 꽂을 수 있음
// - 확인과 저장 사이에 서재에서 책이 삭제되지 않도록 한 트랜잭션으로 처리
export async function saveBookshelves(uid: string, bookshelves: BookshelfData[]): Promise<string | null> {
    return admin.firestore().runTransaction(async (transaction) => {
        const library = await transaction.get(userRef(uid).collection("library"));
        const thicknessById = new Map<string, number>();
        library.docs.forEach((doc) => {
            const { width, height, thickness } = toLibraryBook(doc).size;
            if (width && height && thickness) thicknessById.set(doc.id, thickness);
        });

        for (const { books } of bookshelves.flatMap((bookshelf) => bookshelf.shelves)) {
            if (!books.every((itemId) => thicknessById.has(itemId))) return "책장에 꽂을 수 없는 책이 있습니다";

            const totalThickness = books.reduce((sum, itemId) => sum + (thicknessById.get(itemId) ?? 0), 0);
            if (totalThickness > MAX_SHELF_INNER_WIDTH) return "한 단에 꽂을 수 있는 폭을 넘었습니다";
        }

        bookshelves.forEach((bookshelf, index) => {
            transaction.set(userRef(uid).collection("bookshelves").doc(String(index + 1)), {
                material: bookshelf.material,
                shelves: bookshelf.shelves.map((shelf) => ({ books: shelf.books })),
            });
        });
        return null;
    });
}

// 책 한 권을 고른 단의 맨 오른쪽에 꽂기 - 꽂을 수 없으면 그 이유를 반환
// - 서재에 없는 책이면 "읽고 싶은 책"으로 함께 추가 (꽂을 수 없으면 서재에도 추가하지 않음)
export async function placeBook(
    uid: string,
    book: Yes24ItemLookupType,
    { itemId, spineRatio, bookshelfIndex, shelfIndex }: PlaceBookInput
): Promise<string | null> {
    const libraryRef = userRef(uid).collection("library");
    const bookshelvesRef = userRef(uid).collection("bookshelves");

    return admin.firestore().runTransaction(async (transaction) => {
        const libraryDoc = await transaction.get(libraryRef.doc(itemId));
        const bookshelves = toBookshelves(await transaction.get(bookshelvesRef));

        const isPlaced = bookshelves.some(({ shelves }) => shelves.some(({ books }) => books.includes(itemId)));
        if (isPlaced) return "이미 책장에 꽂혀 있는 책입니다";

        const bookshelf = bookshelves[bookshelfIndex];
        const shelf = bookshelf?.shelves[shelfIndex];
        if (!shelf) return "꽂을 단을 찾을 수 없습니다";

        // 서재에 있는 책은 서재에 저장된 크기, 새 책은 YES24에서 조회한 크기 사용
        const { width, height, thickness } = libraryDoc.exists
            ? toLibraryBook(libraryDoc).size
            : {
                  ...book.size,
                  thickness: estimateThickness(book.size.height, spineRatio) ?? estimateThicknessByPages(book.pages),
              };
        if (!width || !height || !thickness) return "크기를 알 수 없어 책장에 꽂을 수 없는 책입니다";

        const shelfDocs = shelf.books.length
            ? await transaction.getAll(...shelf.books.map((id) => libraryRef.doc(id)))
            : [];
        const shelfThicknesses = shelfDocs.map((doc) => toLibraryBook(doc).size.thickness ?? 0);
        if (!canAddToShelf(shelfThicknesses, thickness)) return "이 단에는 더 꽂을 자리가 없습니다";

        if (!libraryDoc.exists) {
            const record = { status: READING_STATUS.wish, startedAt: null, finishedAt: null, readPage: 0 };
            transaction.set(libraryRef.doc(itemId), createLibraryData(book, spineRatio, record));
        }
        transaction.set(bookshelvesRef.doc(String(bookshelfIndex + 1)), {
            material: bookshelf.material,
            shelves: bookshelf.shelves.map(({ books }, index) => ({
                books: index === shelfIndex ? [...books, itemId] : books,
            })),
        });
        return null;
    });
}
