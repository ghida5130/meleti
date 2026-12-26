"use client";

import { useState } from "react";
import styles from "./bookshelf.module.scss";

// types
import { UsersBookInfo } from "@/types/library";
import { BookshelfEditorProps } from "@/types/props/bookshelf";

// hooks & utils
import { useBookshelfEditor } from "@/hooks/bookshelf/useBookshelfEditor";
import { MAX_SHELF_COUNT } from "@/utils/book/bookshelfLimits";

// components
import Bookshelf3DViewer from "@/components/book/viewer/bookshelf3DViewer";
import Popup from "@/components/ui/popup";
import BookshelfBookPopup from "./bookshelfBookPopup";
import BookshelfOrderList from "./bookshelfOrderList";
import ShelfPicker from "./shelfPicker";
import UnplacedBooks from "./unplacedBooks";

// 3D 책장을 보면서 편집하는 화면
export default function BookshelfEditor({ libraryBooks, savedBookshelves }: BookshelfEditorProps) {
    const editor = useBookshelfEditor(libraryBooks, savedBookshelves);
    const { bookshelves, bookshelf, bookshelfIndex } = editor;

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
    // 3D 책장에 표시할 단별 도서
    const shelvesToShow = bookshelf.shelves.map((shelf) =>
        shelf.books.flatMap((itemId) => editor.shelfBookById.get(itemId) ?? [])
    );
    const placedCount = bookshelf.shelves.reduce((sum, shelf) => sum + shelf.books.length, 0);
    // 보고 있는 책장에 꽂힌 책의 두께를 모두 더한 길이 (단위: cm)
    const placedLength = editor.getShelfThickness(bookshelf.shelves.flatMap((shelf) => shelf.books)) / 10;
    const selectedBook = libraryBooks.find((book) => book.id === selectedBookId);

    const removeLastShelf = () => {
        editor.removeLastShelf();
        // 삭제하는 단을 확대해서 보고 있었다면 전체 보기로 전환
        if (focusedShelf === bookshelf.shelves.length - 1) setFocusedShelf(null);
    };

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
                                editor.setBookshelfIndex(index);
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
                    disabled={!editor.isEdited || editor.isSaving}
                    onClick={editor.save}
                >
                    저장
                </button>
            </div>
            {editor.isEdited && (
                <p className={styles.unsavedNotice} role="status">
                    저장하지 않은 변경 사항이 있습니다. 저장을 눌러야 책장에 반영됩니다.
                </p>
            )}

            <div className={styles.viewer} onClick={(event) => event.stopPropagation()}>
                <Bookshelf3DViewer
                    shelves={shelvesToShow}
                    material={bookshelf.material}
                    onMaterialChange={editor.changeMaterial}
                    focusedShelf={focusedShelf}
                    onFocusedShelfChange={setFocusedShelf}
                    selectedBookId={selectedBookId}
                    onSelectBook={setSelectedBookId}
                    playInsert={!playedBookshelves.includes(bookshelfIndex)}
                />
                {selectedBook ? (
                    <BookshelfBookPopup book={selectedBook} onClose={() => setSelectedBookId(null)} />
                ) : (
                    <p className={styles.bookshelfSummary}>
                        {placedCount}권 · {placedLength.toFixed(1)}cm
                    </p>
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
                        onClick={editor.addShelf}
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
                {isOrderListOpen && (
                    <BookshelfOrderList
                        shelves={bookshelf.shelves}
                        libraryBooks={libraryBooks}
                        getShelfThickness={editor.getShelfThickness}
                        onMoveBook={editor.moveBook}
                        onRemoveBook={editor.removeBook}
                    />
                )}
            </section>

            <UnplacedBooks
                books={editor.unplacedBooks}
                bookshelfIndex={bookshelfIndex}
                isPlaceable={(itemId) => editor.shelfBookById.has(itemId)}
                onSelect={setBookToAdd}
            />

            {bookToAdd && (
                <Popup label="몇 단에 꽂을까요?" onClose={() => setBookToAdd(null)}>
                    <p className={styles.pickerBookTitle}>{bookToAdd.title}</p>
                    <ShelfPicker
                        shelves={bookshelf.shelves}
                        canAdd={(books) => editor.canAddBook(books, bookToAdd.id)}
                        onSelect={(shelfIndex) => {
                            editor.addBookToShelf(shelfIndex, bookToAdd.id);
                            setBookToAdd(null);
                        }}
                    />
                </Popup>
            )}
        </div>
    );
}
