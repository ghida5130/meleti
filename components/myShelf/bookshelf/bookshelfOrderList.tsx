"use client";

import { useState } from "react";
import styles from "./bookshelf.module.scss";
import { BookshelfOrderListProps } from "@/types/props/bookshelf";
import { formatThickness } from "@/utils/book/bookshelfBook";
import { MAX_SHELF_INNER_WIDTH } from "@/utils/book/bookshelfLimits";

// 단별로 꽂힌 책 목록 (순서 변경, 빼기)
export default function BookshelfOrderList({
    shelves,
    libraryBooks,
    getShelfThickness,
    onMoveBook,
    onRemoveBook,
}: BookshelfOrderListProps) {
    // 끌어서 옮기는 중인 책
    const [draggingBookId, setDraggingBookId] = useState<string | null>(null);

    // 손잡이를 누르면 끌기 시작 (손가락이 목록 밖으로 나가도 목록이 움직임을 계속 받도록 고정)
    const startDrag = (event: React.PointerEvent<HTMLSpanElement>, itemId: string) => {
        event.preventDefault();
        event.currentTarget.closest("ol")?.setPointerCapture(event.pointerId);
        setDraggingBookId(itemId);
    };

    // 끄는 중에 손가락 아래에 있는 책의 자리로 순서 변경
    const handleDragMove = (event: React.PointerEvent<HTMLOListElement>, shelfIndex: number) => {
        if (!draggingBookId) return;

        const hoveredItem = document
            .elementFromPoint(event.clientX, event.clientY)
            ?.closest<HTMLLIElement>("li[data-book-index]");
        if (!hoveredItem || hoveredItem.parentElement !== event.currentTarget) return;

        const bookIndex = shelves[shelfIndex].books.indexOf(draggingBookId);
        const targetIndex = Number(hoveredItem.dataset.bookIndex);
        if (targetIndex !== bookIndex) onMoveBook(shelfIndex, bookIndex, targetIndex);
    };

    return (
        <>
            {shelves.map((shelf, shelfIndex) => (
                <div key={shelfIndex} className={styles.shelfGroup}>
                    <h3>
                        {shelfIndex + 1}단{" "}
                        <span>
                            {shelf.books.length}권 · 두께 합 {Math.round(getShelfThickness(shelf.books))} /{" "}
                            {MAX_SHELF_INNER_WIDTH}mm
                        </span>
                    </h3>
                    {shelf.books.length === 0 && <p className={styles.guide}>꽂힌 책이 없습니다.</p>}
                    <ol
                        className={styles.selectedList}
                        onPointerMove={(event) => handleDragMove(event, shelfIndex)}
                        onPointerUp={() => setDraggingBookId(null)}
                        onPointerCancel={() => setDraggingBookId(null)}
                    >
                        {shelf.books.map((itemId, bookIndex) => {
                            const book = libraryBooks.find((libraryBook) => libraryBook.id === itemId);
                            if (!book) return null;

                            return (
                                <li
                                    key={itemId}
                                    data-book-index={bookIndex}
                                    className={`${styles.selectedItem} ${
                                        itemId === draggingBookId ? styles.selectedItemDragging : ""
                                    }`}
                                >
                                    <span
                                        className={styles.dragHandle}
                                        aria-hidden="true"
                                        onPointerDown={(event) => startDrag(event, itemId)}
                                    >
                                        <i />
                                        <i />
                                        <i />
                                    </span>
                                    <span className={styles.order}>{bookIndex + 1}</span>
                                    <div className={styles.selectedText}>
                                        <p>{book.title}</p>
                                        <p>
                                            세로 {book.size.height}mm · 두께 약{" "}
                                            {formatThickness(book.size.thickness)}mm
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        aria-label={`${book.title} 앞으로 이동`}
                                        disabled={bookIndex === 0}
                                        onClick={() => onMoveBook(shelfIndex, bookIndex, bookIndex - 1)}
                                    >
                                        ↑
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={`${book.title} 뒤로 이동`}
                                        disabled={bookIndex === shelf.books.length - 1}
                                        onClick={() => onMoveBook(shelfIndex, bookIndex, bookIndex + 1)}
                                    >
                                        ↓
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={`${book.title} 빼기`}
                                        onClick={() => onRemoveBook(shelfIndex, itemId)}
                                    >
                                        ✕
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            ))}
        </>
    );
}
