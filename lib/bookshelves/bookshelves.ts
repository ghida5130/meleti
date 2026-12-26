import { admin } from "@/lib/firebase/firebaseAdmin";
import { toLibraryBook } from "@/lib/library/library";
import { BookshelfData } from "@/types/bookshelf";
import { BOOKSHELF_COUNT, MAX_SHELF_INNER_WIDTH } from "@/utils/book/bookshelfLimits";

// Firestore users/{uid}/bookshelves 컬렉션 - 문서 ID가 책장 번호(1~3)
const userRef = (uid: string) => admin.firestore().collection("users").doc(uid);

// 책장 목록 조회 (저장한 적 없는 책장은 한 단짜리 빈 책장)
export async function getBookshelves(uid: string): Promise<BookshelfData[]> {
    const snapshot = await userRef(uid).collection("bookshelves").get();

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
