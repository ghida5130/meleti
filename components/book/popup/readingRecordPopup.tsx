"use client";

import { useState } from "react";
import styles from "./readingRecordPopup.module.scss";

// DatePicker
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { startOfDay } from "date-fns";
import { ko } from "date-fns/locale";

// types
import { READING_STATUS, ReadingStatus } from "@/types/library";
import { DateFieldProps, ReadingRecordPopupProps } from "@/types/props/book";

const toDate = (value: string | null | undefined) => (value ? new Date(value) : null);
// 시각이 달라 같은 날의 앞뒤가 바뀌지 않도록 그날의 0시로 저장
const toDayString = (date: Date | null) => (date ? startOfDay(date).toISOString() : null);

// 날짜 입력 한 칸 - 날짜를 모르면 비워 둘 수 있음
function DateField({ id, label, date, onChange }: DateFieldProps) {
    return (
        <div className={styles.field}>
            <div className={styles.fieldHeader}>
                <label htmlFor={id}>{label}</label>
                <button type="button" onClick={() => onChange(new Date())}>
                    오늘
                </button>
                <button type="button" onClick={() => onChange(null)}>
                    날짜 모름
                </button>
            </div>
            <DatePicker
                id={id}
                selected={date}
                onChange={onChange}
                maxDate={new Date()}
                showMonthDropdown
                showYearDropdown
                dropdownMode="select"
                locale={ko}
                dateFormat="yyyy.MM.dd"
                placeholderText="날짜 모름"
                autoComplete="off"
            />
        </div>
    );
}

// 독서 상태와 날짜, 쪽수를 입력하는 창 (서재에 추가할 때와 기록을 수정할 때 함께 사용)
export default function ReadingRecordPopup({
    heading,
    bookTitle,
    initialRecord,
    submitLabel,
    isPending,
    onSubmit,
    onClose,
}: ReadingRecordPopupProps) {
    const [status, setStatus] = useState<ReadingStatus>(initialRecord?.status ?? READING_STATUS.wish);
    const [startedAt, setStartedAt] = useState(toDate(initialRecord?.startedAt));
    // 새로 추가하거나 아직 다 읽지 않은 책은 오늘 다 읽은 것으로 시작
    const [finishedAt, setFinishedAt] = useState(
        initialRecord?.status === READING_STATUS.finished ? toDate(initialRecord.finishedAt) : new Date()
    );
    const [readPage, setReadPage] = useState(initialRecord?.readPage ? String(initialRecord.readPage) : "");

    const isFinished = status === READING_STATUS.finished;
    const hasReadPage = status === READING_STATUS.reading || status === READING_STATUS.stopped;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            status,
            startedAt: toDayString(startedAt),
            finishedAt: isFinished ? toDayString(finishedAt) : null,
            readPage: hasReadPage ? Number(readPage) : 0,
        });
    };

    return (
        <div className={styles.popupArea}>
            <form className={styles.popup} role="dialog" aria-label={heading} onSubmit={handleSubmit}>
                <button type="button" className={styles.closeButton} aria-label="닫기" onClick={onClose} />
                <h3>{heading}</h3>
                <p className={styles.bookTitle}>{bookTitle}</p>
                <div className={styles.statusButtons} role="group" aria-label="독서 상태">
                    {Object.values(READING_STATUS).map((value) => (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={value === status}
                            className={value === status ? styles.statusButtonActive : ""}
                            onClick={() => setStatus(value)}
                        >
                            {value}
                        </button>
                    ))}
                </div>
                {status !== READING_STATUS.wish && (
                    <DateField id="started-at" label="시작한 날짜" date={startedAt} onChange={setStartedAt} />
                )}
                {isFinished && (
                    <DateField id="finished-at" label="다 읽은 날짜" date={finishedAt} onChange={setFinishedAt} />
                )}
                {hasReadPage && (
                    <div className={styles.field}>
                        <div className={styles.fieldHeader}>
                            <label htmlFor="read-page">읽은 쪽수</label>
                        </div>
                        <input
                            id="read-page"
                            value={readPage}
                            inputMode="numeric"
                            maxLength={5}
                            placeholder="0"
                            onChange={(e) => setReadPage(e.target.value.replace(/\D/g, ""))}
                        />
                    </div>
                )}
                <button type="submit" className={styles.submitButton} disabled={isPending}>
                    {isPending ? "저장 중..." : submitLabel}
                </button>
            </form>
        </div>
    );
}
