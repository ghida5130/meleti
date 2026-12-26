import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

// types
import { BookshelfBook, BookshelfData } from "@/types/bookshelf";
import { UsersBookInfo } from "@/types/library";

// hooks & utils
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";
import { useToast } from "@/hooks/redux/useToast";
import { useUserData } from "@/hooks/redux/useUserData";
import { DEMO_WRITE_MESSAGE } from "@/lib/demo/demoUser";
import { toBookshelfBook } from "@/utils/book/bookshelfBook";
import { MAX_BOOKS_PER_SHELF, MAX_SHELF_INNER_WIDTH } from "@/utils/book/bookshelfLimits";

// 책장 편집 (책을 꽂고 빼고 옮기기, 단 수와 재질 변경, 저장)
// - 저장을 누르기 전까지는 화면에서만 바뀜
export function useBookshelfEditor(libraryBooks: UsersBookInfo[], savedBookshelves: BookshelfData[]) {
    const { uid, isDemo } = useUserData();
    const { setToast } = useToast();
    const queryClient = useQueryClient();
    const { mutate: saveBookshelves, isPending: isSaving } = useSecureMutation<
        { success: boolean },
        { bookshelves: BookshelfData[] }
    >("POST", "/api/users/bookshelves", {
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: [uid, "/api/users/bookshelves"] });
            setEditedBookshelves(null);
            setToast({ message: "책장이 저장되었습니다", type: "success" });
        },
        onError: (error) => setToast({ message: error.message, type: "error" }),
    });

    // 저장하지 않은 편집 내용 (편집 전에는 null)
    const [editedBookshelves, setEditedBookshelves] = useState<BookshelfData[] | null>(null);
    // 보고 있는 책장 (0: 책장 1)
    const [bookshelfIndex, setBookshelfIndex] = useState(0);

    const bookshelves = editedBookshelves ?? savedBookshelves;
    const bookshelf = bookshelves[bookshelfIndex];

    const shelfBookById = new Map<string, BookshelfBook>();
    libraryBooks.forEach((book) => {
        const shelfBook = toBookshelfBook(book);
        if (shelfBook) shelfBookById.set(book.id, shelfBook);
    });

    // 어느 책장에도 꽂지 않은 책
    const placedIds = new Set(bookshelves.flatMap((item) => item.shelves.flatMap((shelf) => shelf.books)));
    const unplacedBooks = libraryBooks.filter((book) => !placedIds.has(book.id));

    const getShelfThickness = (books: string[]) =>
        books.reduce((sum, itemId) => sum + (shelfBookById.get(itemId)?.thickness ?? 0), 0);

    // 해당 단에 책을 더 꽂을 수 있는지 확인 (권수, 두께 합 제한)
    const canAddToShelf = (books: string[], itemId: string) => {
        const thickness = shelfBookById.get(itemId)?.thickness ?? 0;
        return books.length < MAX_BOOKS_PER_SHELF && getShelfThickness(books) + thickness <= MAX_SHELF_INNER_WIDTH;
    };

    // 보고 있는 책장의 내용을 변경
    const updateBookshelf = (nextBookshelf: BookshelfData) => {
        setEditedBookshelves(bookshelves.map((item, index) => (index === bookshelfIndex ? nextBookshelf : item)));
    };

    // 보고 있는 책장에서 한 단의 책 목록을 변경
    const updateShelfBooks = (shelfIndex: number, books: string[]) => {
        updateBookshelf({
            ...bookshelf,
            shelves: bookshelf.shelves.map((shelf, index) => (index === shelfIndex ? { books } : shelf)),
        });
    };

    const addShelf = () => {
        updateBookshelf({ ...bookshelf, shelves: [...bookshelf.shelves, { books: [] }] });
    };

    // 맨 아래 단을 삭제 (꽂혀 있던 책은 서재 목록으로 돌아감)
    const removeLastShelf = () => {
        updateBookshelf({ ...bookshelf, shelves: bookshelf.shelves.slice(0, -1) });
    };

    // 고른 단의 마지막 칸(맨 오른쪽)에 책 추가
    const addBookToShelf = (shelfIndex: number, itemId: string) => {
        updateShelfBooks(shelfIndex, [...bookshelf.shelves[shelfIndex].books, itemId]);
    };

    // 단 안에서 책을 다른 순서(targetIndex)로 이동
    const moveBook = (shelfIndex: number, bookIndex: number, targetIndex: number) => {
        const books = [...bookshelf.shelves[shelfIndex].books];
        if (targetIndex < 0 || targetIndex >= books.length) return;

        const [movedBook] = books.splice(bookIndex, 1);
        books.splice(targetIndex, 0, movedBook);
        updateShelfBooks(shelfIndex, books);
    };

    const removeBook = (shelfIndex: number, itemId: string) => {
        updateShelfBooks(
            shelfIndex,
            bookshelf.shelves[shelfIndex].books.filter((id) => id !== itemId)
        );
    };

    const changeMaterial = (material: number) => updateBookshelf({ ...bookshelf, material });

    const save = () => {
        if (isDemo) setToast({ message: DEMO_WRITE_MESSAGE, type: "error" });
        else saveBookshelves({ bookshelves });
    };

    return {
        bookshelves,
        bookshelf,
        bookshelfIndex,
        setBookshelfIndex,
        shelfBookById,
        unplacedBooks,
        isEdited: editedBookshelves !== null,
        isSaving,
        getShelfThickness,
        canAddToShelf,
        addShelf,
        removeLastShelf,
        addBookToShelf,
        moveBook,
        removeBook,
        changeMaterial,
        save,
    };
}
