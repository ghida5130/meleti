"use client";

import { FormEvent, useState } from "react";
import styles from "./quoteForm.module.scss";
import { QUOTE_MAX_LENGTH } from "@/types/quote";
import { QuoteFormProps } from "@/types/props/quote";
import PageTitle from "@/components/ui/pageTitle";

const visibilityOptions = [
    { isPublic: false, label: "비공개", description: "나만 볼 수 있습니다" },
    { isPublic: true, label: "공개", description: "커뮤니티에 게시됩니다" },
];

// 글귀 작성과 수정에서 함께 쓰는 입력 화면
export default function QuoteForm({
    heading,
    initialQuote,
    submitLabel,
    isPending,
    onSubmit,
    children,
}: QuoteFormProps) {
    const [page, setPage] = useState(String(initialQuote.page ?? ""));
    const [text, setText] = useState(initialQuote.text);
    const [isPublic, setIsPublic] = useState(initialQuote.isPublic);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onSubmit({ page: page ? Number(page) : null, text, isPublic });
    };

    return (
        <form className={styles.wrap} onSubmit={handleSubmit}>
            <PageTitle title={heading} />

            <section className={styles.field}>
                <h2 className={styles.label}>책</h2>
                {children}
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
                    {isPending ? "저장하는 중..." : submitLabel}
                </button>
            </div>
        </form>
    );
}
