"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./feedbackPage.module.scss";
import { FEEDBACK_MAX_LENGTH, FEEDBACK_TYPES, FeedbackInput, FeedbackType } from "@/types/feedback";

// hooks & utils
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";
import { useToast } from "@/hooks/redux/useToast";

// components
import PageTitle from "@/components/ui/pageTitle";

// 의견 보내기 화면 (보낸 의견은 관리자 화면에서 확인)
export default function FeedbackPage() {
    const [type, setType] = useState<FeedbackType>(FEEDBACK_TYPES[0]);
    const [text, setText] = useState("");
    const [email, setEmail] = useState("");
    const { setToast } = useToast();
    const router = useRouter();

    const { mutate: sendFeedback, isPending } = useSecureMutation<{ success: boolean }, FeedbackInput>(
        "POST",
        "/api/feedback",
        {
            onSuccess: () => {
                setToast({ message: "의견을 보냈습니다. 고맙습니다", type: "success" });
                router.push("/user");
            },
            onError: (error) => setToast({ message: error.message, type: "error" }),
        }
    );

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        sendFeedback({ type, text, email: email || null });
    };

    return (
        <form className={styles.wrap} onSubmit={handleSubmit}>
            <PageTitle title="의견 보내기" />

            <section className={styles.field}>
                <h2 className={styles.label}>종류</h2>
                <div className={styles.types} role="group" aria-label="의견 종류">
                    {FEEDBACK_TYPES.map((option) => (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={type === option}
                            onClick={() => setType(option)}
                        >
                            {option}
                        </button>
                    ))}
                </div>
            </section>

            <section className={styles.field}>
                <label className={styles.label} htmlFor="feedback-text">
                    내용
                </label>
                <textarea
                    id="feedback-text"
                    className={styles.textarea}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    maxLength={FEEDBACK_MAX_LENGTH}
                    placeholder="불편했던 점이나 있으면 좋겠다고 생각한 기능을 적어 주세요."
                    required
                />
                <p className={styles.counter}>
                    {text.length} / {FEEDBACK_MAX_LENGTH}
                </p>
            </section>

            <section className={styles.field}>
                <label className={styles.label} htmlFor="feedback-email">
                    답변 받을 이메일 <span>(선택)</span>
                </label>
                <input
                    id="feedback-email"
                    className={styles.input}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                />
                <p className={styles.guide}>답변이 필요할 때만 적어 주세요. 답변을 보내는 데만 사용합니다.</p>
            </section>

            <div className={styles.submitArea}>
                <button type="submit" className={styles.submitButton} disabled={isPending || !text.trim()}>
                    {isPending ? "보내는 중..." : "보내기"}
                </button>
            </div>
        </form>
    );
}
