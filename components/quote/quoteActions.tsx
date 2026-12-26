"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Quote } from "@/types/quote";

// hooks & utils
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";
import { useToast } from "@/hooks/redux/useToast";
import { useUserData } from "@/hooks/redux/useUserData";
import { DEMO_WRITE_MESSAGE } from "@/lib/demo/demoUser";

// components
import ConfirmPopup from "@/components/ui/confirmPopup";

// 내가 남긴 글귀의 수정, 삭제 버튼
export default function QuoteActions({ quote }: { quote: Quote }) {
    const [isConfirming, setIsConfirming] = useState(false);
    const { uid, isDemo } = useUserData();
    const { setToast } = useToast();
    const router = useRouter();
    const queryClient = useQueryClient();

    const { mutate: deleteQuote, isPending } = useSecureMutation<{ success: boolean }, void>(
        "DELETE",
        `/api/users/quotes/${quote.id}`,
        {
            onSuccess: () => {
                setIsConfirming(false);
                queryClient.invalidateQueries({ queryKey: [uid] });
                setToast({ message: "글귀를 삭제했습니다", type: "success" });
                router.refresh();
            },
            onError: (error) => setToast({ message: error.message, type: "error" }),
        }
    );

    const openConfirm = () => {
        if (isDemo) setToast({ message: DEMO_WRITE_MESSAGE, type: "error" });
        else setIsConfirming(true);
    };

    return (
        <>
            <Link href={`/community/post/quote/edit/${quote.id}`}>수정</Link>
            <button type="button" onClick={openConfirm}>
                삭제
            </button>
            {isConfirming && (
                <ConfirmPopup
                    title="글귀를 삭제할까요?"
                    description="삭제한 글귀는 되돌릴 수 없습니다."
                    confirmLabel="삭제"
                    isPending={isPending}
                    onConfirm={() => deleteQuote()}
                    onClose={() => setIsConfirming(false)}
                />
            )}
        </>
    );
}
