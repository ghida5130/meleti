"use client";

import { useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import styles from "./placeOnBookshelfPopup.module.scss";

// types
import { BookshelfData, PlaceBookInput } from "@/types/bookshelf";
import { UsersBookInfo } from "@/types/library";
import { PlaceOnBookshelfPopupProps } from "@/types/props/book";

// hooks & utils
import { useSecureGetQuery } from "@/hooks/queries/useSecureGetQuery";
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";
import { useToast } from "@/hooks/redux/useToast";
import { useUserData } from "@/hooks/redux/useUserData";
import { canAddToShelf } from "@/utils/book/bookshelfLimits";

// components
import ShelfPicker from "@/components/myShelf/bookshelf/shelfPicker";
import Popup from "@/components/ui/popup";

// 책장과 단을 골라 책을 바로 꽂는 창
export default function PlaceOnBookshelfPopup({
    itemId,
    bookTitle,
    spineRatio,
    thickness,
    onClose,
}: PlaceOnBookshelfPopupProps) {
    const [bookshelfIndex, setBookshelfIndex] = useState(0);
    const { uid } = useUserData();
    const { setToast } = useToast();
    const queryClient = useQueryClient();

    const { data: libraryBooks, error: libraryError } = useSecureGetQuery<UsersBookInfo[]>("/api/users/library");
    const { data: bookshelves, error: bookshelfError } = useSecureGetQuery<BookshelfData[]>("/api/users/bookshelves");
    const { mutate: placeBook, isPending } = useSecureMutation<{ success: boolean }, PlaceBookInput>(
        "POST",
        "/api/users/bookshelves/books",
        {
            onSuccess: (_, placed) => {
                queryClient.invalidateQueries({ queryKey: [uid] });
                setToast({
                    message: `책장 ${placed.bookshelfIndex + 1}의 ${placed.shelfIndex + 1}단에 꽂았습니다`,
                    type: "success",
                });
                onClose();
            },
            onError: (error) => setToast({ message: error.message, type: "error" }),
        }
    );

    const renderContent = () => {
        if (libraryError || bookshelfError) return <p className={styles.message}>책장을 불러오지 못했습니다.</p>;
        if (!libraryBooks || !bookshelves) return <p className={styles.message}>책장을 불러오는 중입니다.</p>;

        const placedIndex = bookshelves.findIndex(({ shelves }) => shelves.some(({ books }) => books.includes(itemId)));
        if (placedIndex !== -1) {
            return (
                <>
                    <p className={styles.message}>이미 책장 {placedIndex + 1}에 꽂혀 있는 책입니다.</p>
                    <Link href="/myshelf/bookshelf" className={styles.bookshelfLink}>
                        책장 보기
                    </Link>
                </>
            );
        }

        const thicknessById = new Map(libraryBooks.map((book) => [book.id, book.size.thickness ?? 0]));
        const isInLibrary = thicknessById.has(itemId);
        const bookThickness = thicknessById.get(itemId) || thickness;

        return (
            <>
                <div className={styles.bookshelfTabs} role="group" aria-label="책장 선택">
                    {bookshelves.map((_, index) => (
                        <button
                            key={index}
                            type="button"
                            aria-pressed={index === bookshelfIndex}
                            onClick={() => setBookshelfIndex(index)}
                        >
                            책장 {index + 1}
                        </button>
                    ))}
                </div>
                <ShelfPicker
                    shelves={bookshelves[bookshelfIndex].shelves}
                    canAdd={(books) =>
                        canAddToShelf(
                            books.map((id) => thicknessById.get(id) ?? 0),
                            bookThickness
                        )
                    }
                    onSelect={(shelfIndex) => {
                        if (!isPending) placeBook({ itemId, spineRatio, bookshelfIndex, shelfIndex });
                    }}
                />
                {!isInLibrary && (
                    <p className={styles.guide}>서재에 없는 책이라 &quot;읽고 싶은 책&quot;으로 함께 추가됩니다.</p>
                )}
            </>
        );
    };

    return (
        <Popup label="내 책장에 꽂기" onClose={onClose}>
            <p className={styles.bookTitle}>{bookTitle}</p>
            {renderContent()}
        </Popup>
    );
}
