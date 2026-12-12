import type { BookshelfData } from "@/app/api/users/bookshelves/route";
import { MAX_BOOKS_PER_SHELF } from "@/utils/book/bookshelfLimits";
import { bookshelfTestBooks } from "./bookshelfTestBooks";

// 데모 계정에 미리 꽂아 둔 책장
export function getDemoBookshelves(): BookshelfData[] {
    // 책장 3: 성능 확인용 도서를 한 단에 최대 권수씩 3단으로 가득 채움
    const testBookIds = bookshelfTestBooks.map((book) => book.id);
    const fullShelves = [0, 1, 2].map((shelfIndex) => ({
        books: testBookIds.slice(shelfIndex * MAX_BOOKS_PER_SHELF, (shelfIndex + 1) * MAX_BOOKS_PER_SHELF),
    }));

    return [
        {
            material: 0,
            shelves: [
                { books: ["176787", "257435", "17352", "2950700"] },
                { books: ["44499829", "122090075", "8759796", "197068949"] },
            ],
        },
        { material: 1, shelves: [{ books: ["3239082", "25666436"] }] },
        { material: 0, shelves: fullShelves },
    ];
}
