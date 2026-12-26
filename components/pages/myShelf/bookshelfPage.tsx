"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import styles from "./bookshelfPage.module.scss";

// types
import { UsersBookInfo } from "@/types/library";
import { BookshelfData, BookshelfBook } from "@/types/bookshelf";

// hooks & utils
import { useSecureGetQuery } from "@/hooks/queries/useSecureGetQuery";
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";
import { useToast } from "@/hooks/redux/useToast";
import { useUserData } from "@/hooks/redux/useUserData";
import { DEMO_WRITE_MESSAGE } from "@/lib/demo/demoUser";
import { MAX_BOOKS_PER_SHELF, MAX_SHELF_COUNT, MAX_SHELF_INNER_WIDTH } from "@/utils/book/bookshelfLimits";
import { getSpineImageUrl } from "@/utils/book/spineThickness";

// components
import Loading from "@/components/ui/loading";
import Bookshelf3DViewer from "@/components/book/viewer/bookshelf3DViewer";

// 서재 도서를 3D 책장에 꽂을 도서 정보로 변환
// - 크기를 알 수 없는 책은 꽂을 수 없으므로 null 반환
// - 책등, 뒷면 이미지는 YES24 상품번호로 만든 URL 사용
function toBookshelfBook(book: UsersBookInfo): BookshelfBook | null {
    const { width, height, thickness } = book.size;
    if (width === null || height === null || thickness === null) return null;

    return {
        itemId: book.id,
        cover: book.cover,
        sideCover: getSpineImageUrl(book.id),
        backCover: `https://image.yes24.com/goods/${book.id}/BACK/L`,
        width,
        height,
        thickness,
    };
}

// 두께를 화면에 표시할 값으로 변환 (소수점까지 저장된 값이므로 1mm 단위로 반올림, 알 수 없으면 "-")
function formatThickness(thickness: number | null): string {
    return thickness === null ? "-" : String(Math.round(thickness));
}

export default function BookshelfPage() {
    const { isDemo } = useUserData();
    const { setToast } = useToast();

    const {
        data: libraryBooks,
        isLoading: isLibraryLoading,
        error: libraryError,
    } = useSecureGetQuery<UsersBookInfo[]>("/api/users/library");
    const {
        data: savedBookshelves,
        isLoading: isBookshelfLoading,
        error: bookshelfError,
        refetch: refetchBookshelves,
    } = useSecureGetQuery<BookshelfData[]>("/api/users/bookshelves");
    const { mutateAsync: saveBookshelves, isPending: isSaving } = useSecureMutation<
        { success: boolean },
        { bookshelves: BookshelfData[] }
    >("POST", "/api/users/bookshelves");

    // 저장하지 않은 편집 내용 (편집 전에는 null)
    const [editedBookshelves, setEditedBookshelves] = useState<BookshelfData[] | null>(null);
    // 보고 있는 책장 (0: 책장 1)
    const [bookshelfIndex, setBookshelfIndex] = useState(0);
    // 책이 꽂히는 움직임을 이미 재생한 책장 (다른 책장으로 넘어갈 때 추가, 다시 열면 재생하지 않음)
    const [playedBookshelves, setPlayedBookshelves] = useState<number[]>([]);
    // 꽂힌 책 목록(순서 변경)은 접어 두고 필요할 때만 펼치기
    const [isOrderListOpen, setIsOrderListOpen] = useState(false);
    // 몇 단에 추가할지 고르는 중인 책
    const [bookToAdd, setBookToAdd] = useState<UsersBookInfo | null>(null);
    // 3D 책장에서 확대해서 보는 단 (0: 1단, null: 책장 전체)
    const [focusedShelf, setFocusedShelf] = useState<number | null>(null);
    // 3D 책장에서 눌러서 선택한 책
    const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
    // 꽂힌 책 목록에서 끌어서 옮기는 중인 책
    const [draggingBookId, setDraggingBookId] = useState<string | null>(null);

    if (libraryError || bookshelfError) return <p>책장 데이터 불러오기 실패</p>;
    if (isLibraryLoading || isBookshelfLoading || !libraryBooks || !savedBookshelves) return <Loading />;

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

    // 3D 책장에 표시할 단별 도서
    const shelvesToShow = bookshelf.shelves.map((shelf) =>
        shelf.books.flatMap((itemId) => shelfBookById.get(itemId) ?? [])
    );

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
        // 삭제하는 단을 확대해서 보고 있었다면 전체 보기로 전환
        if (focusedShelf === bookshelf.shelves.length - 1) setFocusedShelf(null);
    };

    // 고른 단의 마지막 칸(맨 오른쪽)에 책 추가
    const addBookToShelf = (shelfIndex: number, itemId: string) => {
        updateShelfBooks(shelfIndex, [...bookshelf.shelves[shelfIndex].books, itemId]);
        setBookToAdd(null);
    };

    // 단 안에서 책을 다른 순서(targetIndex)로 이동
    const moveBook = (shelfIndex: number, bookIndex: number, targetIndex: number) => {
        const books = [...bookshelf.shelves[shelfIndex].books];
        if (targetIndex < 0 || targetIndex >= books.length) return;

        const [movedBook] = books.splice(bookIndex, 1);
        books.splice(targetIndex, 0, movedBook);
        updateShelfBooks(shelfIndex, books);
    };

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

        const bookIndex = bookshelf.shelves[shelfIndex].books.indexOf(draggingBookId);
        const targetIndex = Number(hoveredItem.dataset.bookIndex);
        if (targetIndex !== bookIndex) moveBook(shelfIndex, bookIndex, targetIndex);
    };

    const removeBook = (shelfIndex: number, itemId: string) => {
        updateShelfBooks(
            shelfIndex,
            bookshelf.shelves[shelfIndex].books.filter((id) => id !== itemId)
        );
    };

    const handleSave = async () => {
        if (isDemo) {
            setToast({ message: DEMO_WRITE_MESSAGE, type: "error" });
            return;
        }

        try {
            await saveBookshelves({ bookshelves });
            await refetchBookshelves();
            setEditedBookshelves(null);
            setToast({ message: "책장이 저장되었습니다", type: "success" });
        } catch (error) {
            const message =
                error && typeof error === "object" && "message" in error
                    ? String(error.message)
                    : "책장을 저장하지 못했습니다";
            setToast({ message, type: "error" });
        }
    };

    const placedCount = bookshelf.shelves.reduce((sum, shelf) => sum + shelf.books.length, 0);
    const selectedBook = libraryBooks.find((book) => book.id === selectedBookId);

    // 도서 정보 팝업은 3D 책장 바깥을 누르면 닫기 (3D 책장 안에서는 책이 아닌 곳을 누르면 닫힘)
    return (
        <div className={styles.wrap} onClick={() => setSelectedBookId(null)}>
            <div className={styles.topBar}>
                <div className={styles.bookshelfTabs} role="group" aria-label="책장 선택">
                    {bookshelves.map((_, index) => (
                        <button
                            key={index}
                            type="button"
                            aria-pressed={index === bookshelfIndex}
                            className={index === bookshelfIndex ? styles.bookshelfTabActive : ""}
                            onClick={() => {
                                if (index !== bookshelfIndex) {
                                    setPlayedBookshelves([...playedBookshelves, bookshelfIndex]);
                                }
                                setBookshelfIndex(index);
                                setFocusedShelf(null);
                            }}
                        >
                            책장 {index + 1}
                        </button>
                    ))}
                </div>
                <button
                    type="button"
                    className={styles.saveButton}
                    disabled={editedBookshelves === null || isSaving}
                    onClick={handleSave}
                >
                    저장
                </button>
            </div>
            {editedBookshelves !== null && (
                <p className={styles.unsavedNotice} role="status">
                    저장하지 않은 변경 사항이 있습니다. 저장을 눌러야 책장에 반영됩니다.
                </p>
            )}

            <div className={styles.viewer} onClick={(event) => event.stopPropagation()}>
                <Bookshelf3DViewer
                    shelves={shelvesToShow}
                    material={bookshelf.material}
                    onMaterialChange={(material) => updateBookshelf({ ...bookshelf, material })}
                    focusedShelf={focusedShelf}
                    onFocusedShelfChange={setFocusedShelf}
                    selectedBookId={selectedBookId}
                    onSelectBook={setSelectedBookId}
                    playInsert={!playedBookshelves.includes(bookshelfIndex)}
                />
                {selectedBook && (
                    <div className={styles.bookPopup} role="dialog" aria-label="도서 정보">
                        <div className={styles.bookPopupCover}>
                            <Image
                                src={selectedBook.cover}
                                alt={`${selectedBook.title} cover image`}
                                fill
                                sizes="60px"
                                style={{ objectFit: "cover", objectPosition: "top" }}
                            />
                        </div>
                        <div className={styles.bookPopupText}>
                            <p>{selectedBook.title}</p>
                            <p>
                                가로 {selectedBook.size.width} × 세로 {selectedBook.size.height} × 두께 약{" "}
                                {formatThickness(selectedBook.size.thickness)}mm
                            </p>
                            <p>
                                {selectedBook.totalPages}쪽 · {selectedBook.status}
                            </p>
                            <Link href={`/myshelf/detail/${selectedBook.id}`}>상세 보기</Link>
                        </div>
                        <button type="button" aria-label="도서 정보 닫기" onClick={() => setSelectedBookId(null)}>
                            ✕
                        </button>
                    </div>
                )}
            </div>

            <section className={styles.section}>
                <div className={styles.shelfCount}>
                    <h2>단 수</h2>
                    <button
                        type="button"
                        aria-label="맨 아래 단 삭제"
                        disabled={bookshelf.shelves.length <= 1}
                        onClick={removeLastShelf}
                    >
                        −
                    </button>
                    <span>{bookshelf.shelves.length}단</span>
                    <button
                        type="button"
                        aria-label="단 추가"
                        disabled={bookshelf.shelves.length >= MAX_SHELF_COUNT}
                        onClick={addShelf}
                    >
                        +
                    </button>
                </div>
            </section>

            <section className={styles.section}>
                <button
                    type="button"
                    className={styles.orderToggle}
                    aria-expanded={isOrderListOpen}
                    onClick={() => setIsOrderListOpen(!isOrderListOpen)}
                >
                    <h2>
                        꽂힌 책 <span>{placedCount}권</span>
                    </h2>
                    <span>{isOrderListOpen ? "접기" : "순서 변경"}</span>
                </button>
                {isOrderListOpen &&
                    bookshelf.shelves.map((shelf, shelfIndex) => (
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
                                                onClick={() => moveBook(shelfIndex, bookIndex, bookIndex - 1)}
                                            >
                                                ↑
                                            </button>
                                            <button
                                                type="button"
                                                aria-label={`${book.title} 뒤로 이동`}
                                                disabled={bookIndex === shelf.books.length - 1}
                                                onClick={() => moveBook(shelfIndex, bookIndex, bookIndex + 1)}
                                            >
                                                ↓
                                            </button>
                                            <button
                                                type="button"
                                                aria-label={`${book.title} 빼기`}
                                                onClick={() => removeBook(shelfIndex, itemId)}
                                            >
                                                ✕
                                            </button>
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>
                    ))}
            </section>

            <section className={styles.section}>
                <h2>
                    꽂지 않은 책 <span>{unplacedBooks.length}권</span>
                </h2>
                <p className={styles.guide}>책을 누르면 책장 {bookshelfIndex + 1}의 원하는 단에 꽂을 수 있습니다.</p>
                <div className={styles.libraryGrid}>
                    {unplacedBooks.map((book) => {
                        const isPlaceable = shelfBookById.has(book.id);

                        return (
                            <button
                                key={book.id}
                                type="button"
                                disabled={!isPlaceable}
                                className={styles.libraryBook}
                                onClick={() => setBookToAdd(book)}
                            >
                                <div className={styles.cover}>
                                    <Image
                                        src={book.cover}
                                        alt={`${book.title} cover image`}
                                        fill
                                        sizes="120px"
                                        style={{ objectFit: "cover", objectPosition: "top" }}
                                    />
                                    {!isPlaceable && <span className={styles.unplaceable}>꽂을 수 없음</span>}
                                </div>
                                <p>{book.title}</p>
                            </button>
                        );
                    })}
                </div>
            </section>

            {bookToAdd && (
                <div className={styles.popupArea}>
                    <div className={styles.popup} role="dialog" aria-label="꽂을 단 선택">
                        <h3>몇 단에 꽂을까요?</h3>
                        <p>{bookToAdd.title}</p>
                        <div className={styles.shelfButtons}>
                            {bookshelf.shelves.map((shelf, shelfIndex) => {
                                const canAdd = canAddToShelf(shelf.books, bookToAdd.id);

                                return (
                                    <button
                                        key={shelfIndex}
                                        type="button"
                                        disabled={!canAdd}
                                        onClick={() => addBookToShelf(shelfIndex, bookToAdd.id)}
                                    >
                                        {shelfIndex + 1}단{!canAdd && <span>추가 불가</span>}
                                    </button>
                                );
                            })}
                        </div>
                        <p className={styles.guide}>
                            한 단에는 두께 합 {MAX_SHELF_INNER_WIDTH}mm, {MAX_BOOKS_PER_SHELF}권까지 꽂을 수 있습니다.
                        </p>
                        <button type="button" className={styles.cancelButton} onClick={() => setBookToAdd(null)}>
                            취소
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
