"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import styles from "./communityPage.module.scss";

// types
import { Quote, QuoteEdit } from "@/types/quote";

// hooks & utils
import { useToast } from "@/hooks/redux/useToast";
import { useUserData } from "@/hooks/redux/useUserData";
import { useSecureGetQuery } from "@/hooks/queries/useSecureGetQuery";
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";

// components
import Loading from "@/components/ui/loading";
import QuoteForm from "@/components/quote/quoteForm";
import QuoteBookSummary from "@/components/quote/quoteBookSummary";

// 글귀 수정 화면 (책은 바꿀 수 없음)
export default function CommunityQuoteEditPage({ quoteId }: { quoteId: string }) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { uid } = useUserData();
    const { setToast } = useToast();
    const url = `/api/users/quotes/${quoteId}`;

    // 수정한 뒤 다시 열었을 때 예전 내용이 입력 칸에 채워지지 않도록 조회 결과를 보관하지 않음
    const { data: quote, isLoading, error } = useSecureGetQuery<Quote>(url, { gcTime: 0 });
    const { mutate: updateQuote, isPending } = useSecureMutation<{ success: boolean }, QuoteEdit>("PATCH", url, {
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [uid] });
            setToast({ message: "글귀를 수정했습니다", type: "success" });
            router.replace("/user/quotes");
            router.refresh();
        },
        onError: (error) => setToast({ message: error.message, type: "error" }),
    });

    if (isLoading) return <Loading />;
    if (error || !quote) return <p className={styles.empty}>{error?.message ?? "글귀를 찾을 수 없습니다"}</p>;

    return (
        <QuoteForm
            heading="글귀 수정"
            initialQuote={quote}
            submitLabel="수정 완료"
            isPending={isPending}
            onSubmit={updateQuote}
        >
            <QuoteBookSummary book={quote} />
        </QuoteForm>
    );
}
