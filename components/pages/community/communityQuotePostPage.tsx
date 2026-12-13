"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import styles from "./communityQuotePostPage.module.scss";

// types
import { Yes24ItemLookupType } from "@/app/api/books/yes24/lookup/route";
import { QUOTE_MAX_LENGTH, QuoteInput } from "@/types/quote";

// hooks & utils
import { useToast } from "@/hooks/redux/useToast";
import { usePublicGetQuery } from "@/hooks/queries/usePublicGetQuery";
import { useSecurePostMutation } from "@/hooks/queries/useSecurePostMutation";

// components
import PageTitle from "@/components/ui/pageTitle";
import QuoteBookPicker from "@/components/quote/quoteBookPicker";

type QuoteBook = Pick<QuoteInput, "itemId" | "bookTitle" | "bookAuthor" | "cover">;

const visibilityOptions = [
    { isPublic: true, label: "공개", description: "커뮤니티에 게시됩니다" },
    { isPublic: false, label: "비공개", description: "나만 볼 수 있습니다" },
];

// 글귀 작성 화면 - baseItemId: 도서 상세에서 넘어온 경우 미리 선택할 책
export default function CommunityQuotePostPage({ baseItemId }: { baseItemId?: string }) {
    const router = useRouter();
    const { setToast } = useToast();
    const [pickedBook, setPickedBook] = useState<QuoteBook | null>(null);
    const [isPickingBook, setIsPickingBook] = useState(false);
    const [page, setPage] = useState("");
    const [text, setText] = useState("");
    const [isPublic, setIsPublic] = useState(true);

    const { data: baseBook } = usePublicGetQuery<Yes24ItemLookupType>(`/api/books/yes24/lookup?itemId=${baseItemId}`, {
        enabled: !!baseItemId,
    });

    // 직접 고른 책이 없으면 도서 상세에서 넘어온 책을 사용
    let book = pickedBook;
    if (!book && baseBook) {
        book = {
            itemId: String(baseBook.itemId),
            bookTitle: baseBook.title,
            bookAuthor: baseBook.author,
            cover: baseBook.cover,
        };
    }

    const { mutate: postQuote, isPending } = useSecurePostMutation<{ success: boolean }, QuoteInput>("/api/users/quotes", {
        onSuccess: () => {
            setToast({ message: "글귀를 남겼습니다.", type: "success" });
            router.push(isPublic ? "/community" : "/user/quotes");
            router.refresh();
        },
        onError: (error) => setToast({ message: error.message, type: "error" }),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!book) {
            setToast({ message: "글귀를 남길 책을 선택해 주세요.", type: "error" });
            return;
        }
        postQuote({ ...book, page: page ? Number(page) : null, text, isPublic });
    };

    return (
        <form className={styles.wrap} onSubmit={handleSubmit}>
            <PageTitle title="글귀 남기기" />

            <section className={styles.field}>
                <h2 className={styles.label}>책</h2>
                {book && !isPickingBook ? (
                    <div className={styles.selectedBook}>
                        <Image src={book.cover} alt="" width={48} height={70} />
                        <div className={styles.selectedBookInfo}>
                            <p className={styles.bookTitle}>{book.bookTitle}</p>
                            <p className={styles.bookAuthor}>{book.bookAuthor}</p>
                        </div>
                        <button type="button" className={styles.changeButton} onClick={() => setIsPickingBook(true)}>
                            변경
                        </button>
                    </div>
                ) : (
                    <QuoteBookPicker
                        onSelect={(selected) => {
                            setPickedBook({
                                itemId: String(selected.itemId),
                                bookTitle: selected.title,
                                bookAuthor: selected.author,
                                cover: selected.cover,
                            });
                            setIsPickingBook(false);
                        }}
                    />
                )}
            </section>

            <section className={styles.field}>
                <label className={styles.label} htmlFor="quote-text">
                    글귀
                </label>
                <textarea
                    id="quote-text"
                    className={styles.textarea}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    maxLength={QUOTE_MAX_LENGTH}
                    placeholder="마음에 남은 문장을 적어 주세요."
                    required
                />
                <p className={styles.counter}>
                    {text.length} / {QUOTE_MAX_LENGTH}
                </p>
            </section>

            <section className={styles.field}>
                <label className={styles.label} htmlFor="quote-page">
                    쪽수 <span>(선택)</span>
                </label>
                <input
                    id="quote-page"
                    className={styles.pageInput}
                    type="number"
                    min={1}
                    value={page}
                    onChange={(e) => setPage(e.target.value)}
                    placeholder="135"
                />
            </section>

            <section className={styles.field}>
                <h2 className={styles.label}>공개 설정</h2>
                <div className={styles.visibility}>
                    {visibilityOptions.map((option) => (
                        <button
                            key={option.label}
                            type="button"
                            className={styles.visibilityOption}
                            aria-pressed={isPublic === option.isPublic}
                            onClick={() => setIsPublic(option.isPublic)}
                        >
                            <strong>{option.label}</strong>
                            <span>{option.description}</span>
                        </button>
                    ))}
                </div>
            </section>

            <div className={styles.submitArea}>
                <button type="submit" className={styles.submitButton} disabled={isPending}>
                    {isPending ? "남기는 중..." : "작성 완료"}
                </button>
            </div>
        </form>
    );
}
