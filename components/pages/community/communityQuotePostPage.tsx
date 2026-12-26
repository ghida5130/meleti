"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

// types
import { QuoteBook, QuoteEdit, QuoteInput } from "@/types/quote";
import { Yes24ItemLookupType } from "@/types/yes24";

// hooks & utils
import { useToast } from "@/hooks/redux/useToast";
import { useUserData } from "@/hooks/redux/useUserData";
import { usePublicGetQuery } from "@/hooks/queries/usePublicGetQuery";
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";

// components
import QuoteForm from "@/components/quote/quoteForm";
import QuoteBookSummary from "@/components/quote/quoteBookSummary";
import QuoteBookPicker from "@/components/quote/quoteBookPicker";

// 글귀 작성 화면 - baseItemId: 도서 상세에서 넘어온 경우 미리 선택할 책
export default function CommunityQuotePostPage({ baseItemId }: { baseItemId?: string }) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { uid } = useUserData();
    const { setToast } = useToast();
    const [pickedBook, setPickedBook] = useState<QuoteBook | null>(null);
    const [isPickingBook, setIsPickingBook] = useState(false);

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

    const { mutate: postQuote, isPending } = useSecureMutation<{ success: boolean }, QuoteInput>("POST", "/api/users/quotes", {
        onSuccess: (_, quote) => {
            queryClient.invalidateQueries({ queryKey: [uid] });
            setToast({ message: "글귀를 남겼습니다.", type: "success" });
            router.push(quote.isPublic ? "/community" : "/user/quotes");
            router.refresh();
        },
        onError: (error) => setToast({ message: error.message, type: "error" }),
    });

    const handleSubmit = (quote: QuoteEdit) => {
        if (!book) {
            setToast({ message: "글귀를 남길 책을 선택해 주세요.", type: "error" });
            return;
        }
        postQuote({ ...book, ...quote });
    };

    return (
        <QuoteForm
            heading="글귀 남기기"
            initialQuote={{ page: null, text: "", isPublic: false }}
            submitLabel="작성 완료"
            isPending={isPending}
            onSubmit={handleSubmit}
        >
            {book && !isPickingBook ? (
                <QuoteBookSummary book={book} onChange={() => setIsPickingBook(true)} />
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
        </QuoteForm>
    );
}
