"use client";

// types
import { UsersBookInfo } from "@/types/library";
import { BookshelfData } from "@/types/bookshelf";

// hooks & utils
import { useSecureGetQuery } from "@/hooks/queries/useSecureGetQuery";

// components
import Loading from "@/components/ui/loading";
import BookshelfEditor from "@/components/myShelf/bookshelf/bookshelfEditor";

export default function BookshelfPage() {
    const {
        data: libraryBooks,
        isLoading: isLibraryLoading,
        error: libraryError,
    } = useSecureGetQuery<UsersBookInfo[]>("/api/users/library");
    const {
        data: savedBookshelves,
        isLoading: isBookshelfLoading,
        error: bookshelfError,
    } = useSecureGetQuery<BookshelfData[]>("/api/users/bookshelves");

    if (libraryError || bookshelfError) return <p>책장 데이터 불러오기 실패</p>;
    if (isLibraryLoading || isBookshelfLoading || !libraryBooks || !savedBookshelves) return <Loading />;

    return <BookshelfEditor libraryBooks={libraryBooks} savedBookshelves={savedBookshelves} />;
}
