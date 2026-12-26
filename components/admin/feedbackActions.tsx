"use client";

import { useRouter } from "next/navigation";
import styles from "./reportActions.module.scss";

// hooks & utils
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";
import { useToast } from "@/hooks/redux/useToast";

// 의견 하나의 처리 버튼
export default function FeedbackActions({ feedbackId }: { feedbackId: string }) {
    const { setToast } = useToast();
    const router = useRouter();

    const { mutate: resolveFeedback, isPending } = useSecureMutation<{ success: boolean }, void>(
        "PATCH",
        `/api/admin/feedback/${feedbackId}`,
        {
            onSuccess: () => {
                setToast({ message: "확인한 의견으로 표시했습니다", type: "success" });
                router.refresh();
            },
            onError: (error) => setToast({ message: error.message, type: "error" }),
        }
    );

    return (
        <div className={styles.buttons}>
            <button type="button" onClick={() => resolveFeedback()} disabled={isPending}>
                확인 완료
            </button>
        </div>
    );
}
