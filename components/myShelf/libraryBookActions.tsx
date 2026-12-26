"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import styles from "./libraryBookActions.module.scss";

// types
import { ReadingRecord, UsersBookInfo } from "@/types/library";

// hooks & utils
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";
import { useToast } from "@/hooks/redux/useToast";
import { useUserData } from "@/hooks/redux/useUserData";
import { DEMO_WRITE_MESSAGE } from "@/lib/demo/demoUser";

// components
import ReadingRecordPopup from "@/components/book/popup/readingRecordPopup";
import ConfirmPopup from "@/components/ui/confirmPopup";

// 서재 상세의 도서 상세, 기록 수정, 삭제 버튼
export default function LibraryBookActions({ book }: { book: UsersBookInfo }) {
    const [openedPopup, setOpenedPopup] = useState<"edit" | "delete" | null>(null);
    const { uid, isDemo } = useUserData();
    const { setToast } = useToast();
    const router = useRouter();
    const queryClient = useQueryClient();
    const url = `/api/users/library/${book.id}`;

    const { mutate: updateRecord, isPending: isUpdating } = useSecureMutation<{ success: boolean }, ReadingRecord>(
        "PATCH",
        url,
        {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: [uid] });
                setOpenedPopup(null);
                setToast({ message: "기록을 수정했습니다", type: "success" });
            },
            onError: (error) => setToast({ message: error.message, type: "error" }),
        }
    );
    const { mutate: deleteBook, isPending: isDeleting } = useSecureMutation<{ success: boolean }, void>("DELETE", url, {
        onSuccess: () => {
            // 지운 책을 이 화면에서 다시 조회하지 않도록, 다음 화면에서 새로 조회하게만 표시
            queryClient.invalidateQueries({ queryKey: [uid], refetchType: "none" });
            setToast({ message: "서재에서 삭제했습니다", type: "success" });
            router.replace("/myshelf");
        },
        onError: (error) => setToast({ message: error.message, type: "error" }),
    });

    const openPopup = (popup: "edit" | "delete") => {
        if (isDemo) setToast({ message: DEMO_WRITE_MESSAGE, type: "error" });
        else setOpenedPopup(popup);
    };

    return (
        <>
            <div className={styles.buttons}>
                <Link href={`/book/${book.id}`}>도서 상세</Link>
                <button type="button" onClick={() => openPopup("edit")}>
                    기록 수정
                </button>
                <button type="button" onClick={() => openPopup("delete")}>
                    삭제
                </button>
            </div>
            {openedPopup === "edit" && (
                <ReadingRecordPopup
                    heading="독서 기록 수정"
                    bookTitle={book.title}
                    initialRecord={book}
                    submitLabel="저장"
                    isPending={isUpdating}
                    onSubmit={updateRecord}
                    onClose={() => setOpenedPopup(null)}
                />
            )}
            {openedPopup === "delete" && (
                <ConfirmPopup
                    title="서재에서 삭제할까요?"
                    description={"독서 기록이 지워지고 책장에서도 빠집니다.\n이 책에 남긴 글귀는 그대로 남습니다."}
                    confirmLabel="삭제"
                    isPending={isDeleting}
                    onConfirm={() => deleteBook()}
                    onClose={() => setOpenedPopup(null)}
                />
            )}
        </>
    );
}
