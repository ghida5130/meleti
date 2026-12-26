"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

// types
import { AddToLibraryInput, ReadingRecord } from "@/types/library";
import { AddToLibraryPopupProps } from "@/types/props/book";

// hooks & utils
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";
import { useToast } from "@/hooks/redux/useToast";
import { useUserData } from "@/hooks/redux/useUserData";
import { getSpineImageUrl, loadSpineRatio } from "@/utils/book/spineThickness";

// components
import ReadingRecordPopup from "./readingRecordPopup";

// 책을 서재에 추가하는 창 (도서 상세와 검색 결과에서 함께 사용)
export default function AddToLibraryPopup({ itemId, bookTitle, onClose }: AddToLibraryPopupProps) {
    const [isSaving, setIsSaving] = useState(false);
    const { setToast } = useToast();
    const { uid } = useUserData();
    const queryClient = useQueryClient();
    const { mutate: addToLibrary } = useSecureMutation<{ success: boolean }, AddToLibraryInput>(
        "POST",
        "/api/users/library",
        {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: [uid] });
                setToast({ message: "서재에 추가되었습니다", type: "success" });
                onClose();
            },
            onError: (error) => {
                setToast({ message: error.message, type: "error" });
                setIsSaving(false);
            },
        }
    );

    const handleSubmit = async (record: ReadingRecord) => {
        setIsSaving(true);
        // 책장에 꽂을 때 쓸 두께를 서버가 추정할 수 있도록 책등 이미지의 비율을 함께 전달
        const spineRatio = await loadSpineRatio(getSpineImageUrl(itemId));
        addToLibrary({ itemId, spineRatio, ...record });
    };

    return (
        <ReadingRecordPopup
            heading="내 서재에 추가하기"
            bookTitle={bookTitle}
            submitLabel="추가하기"
            isPending={isSaving}
            onSubmit={handleSubmit}
            onClose={onClose}
        />
    );
}
