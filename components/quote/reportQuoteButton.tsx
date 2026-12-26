"use client";

import { FormEvent, useState } from "react";
import styles from "./reportQuoteButton.module.scss";
import { REPORT_REASONS, ReportReason } from "@/types/report";

// hooks & utils
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";
import { useToast } from "@/hooks/redux/useToast";
import { useUserData } from "@/hooks/redux/useUserData";

// components
import Popup from "@/components/ui/popup";

// 공개된 글귀의 신고 버튼과 사유 선택 창
export default function ReportQuoteButton({ quoteId }: { quoteId: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const [reason, setReason] = useState<ReportReason | null>(null);
    const { uid, isDemo } = useUserData();
    const { setToast } = useToast();

    const { mutate: reportQuote, isPending } = useSecureMutation<{ success: boolean }, { reason: ReportReason }>(
        "POST",
        `/api/quotes/${quoteId}/reports`,
        {
            onSuccess: () => {
                setIsOpen(false);
                setToast({ message: "신고를 접수했습니다. 확인 후 처리하겠습니다", type: "success" });
            },
            onError: (error) => setToast({ message: error.message, type: "error" }),
        }
    );

    const openPopup = () => {
        if (!uid || isDemo) setToast({ message: "로그인하면 신고할 수 있습니다", type: "error" });
        else setIsOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (reason) reportQuote({ reason });
    };

    return (
        <>
            <button type="button" onClick={openPopup}>
                신고
            </button>
            {isOpen && (
                <Popup label="글귀 신고" onClose={() => setIsOpen(false)}>
                    <form onSubmit={handleSubmit}>
                        <fieldset className={styles.reasons}>
                            <legend>신고하는 이유를 골라 주세요.</legend>
                            {REPORT_REASONS.map((option) => (
                                <label key={option}>
                                    <input
                                        type="radio"
                                        name="reason"
                                        checked={reason === option}
                                        onChange={() => setReason(option)}
                                    />
                                    {option}
                                </label>
                            ))}
                        </fieldset>
                        <button type="submit" className={styles.submitButton} disabled={!reason || isPending}>
                            {isPending ? "보내는 중..." : "신고하기"}
                        </button>
                    </form>
                </Popup>
            )}
        </>
    );
}
