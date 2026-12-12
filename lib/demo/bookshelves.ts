import type { BookshelfData } from "@/app/api/users/bookshelves/route";

// 데모 계정에 미리 꽂아 둔 책장
export function getDemoBookshelves(): BookshelfData[] {
    return [
        {
            material: 0,
            shelves: [
                { books: ["176787", "257435", "17352", "2950700"] },
                { books: ["44499829", "122090075", "8759796", "197068949"] },
            ],
        },
        { material: 1, shelves: [{ books: ["3239082", "25666436"] }] },
    ];
}
