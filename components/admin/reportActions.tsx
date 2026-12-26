"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./reportActions.module.scss";
import { ReportDecision } from "@/types/report";

// hooks & utils
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";
import { useToast } from "@/hooks/redux/useToast";

// components
import ConfirmPopup from "@/components/ui/confirmPopup";

// 신고된 글귀 하나의 처리 버튼
export default function ReportActions({ quoteId, isQuoteDeleted }: { quoteId: string; isQuoteDeleted: boolean }) {
    const [isConfirming, setIsConfirming] = useState(false);
    const { setToast } = useToast();
    const router = useRouter();

    const { mutate: resolveReports, isPending } = useSecureMutation<{ success: boolean }, { decision: ReportDecision }>(
        "PATCH",
        `/api/admin/reports/${quoteId}`,
        {
            onSuccess: () => {
                setIsConfirming(false);
                setToast({ message: "신고를 처리했습니다", type: "success" });
                router.refresh();
            },
            onError: (error) => setToast({ message: error.message, type: "error" }),
        }
    );

    return (
        <div className={styles.buttons}>
            {!isQuoteDeleted && (
                <button type="button" onClick={() => setIsConfirming(true)} disabled={isPending}>
                    글귀 삭제
                </button>
            )}
            <button type="button" onClick={() => resolveReports({ decision: "keep" })} disabled={isPending}>
                {isQuoteDeleted ? "확인 완료" : "문제 없음"}
            </button>
            {isConfirming && (
                <ConfirmPopup
                    title="신고된 글귀를 삭제할까요?"
                    description="작성자의 글귀가 지워지며 되돌릴 수 없습니다."
                    confirmLabel="삭제"
                    isPending={isPending}
                    onConfirm={() => resolveReports({ decision: "delete" })}
                    onClose={() => setIsConfirming(false)}
                />
            )}
        </div>
    );
}
