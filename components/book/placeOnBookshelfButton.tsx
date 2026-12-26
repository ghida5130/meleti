"use client";

import { useState } from "react";
import styles from "./book.module.scss";
import { PlaceOnBookshelfButtonProps } from "@/types/props/book";

// hooks & utils
import { useToast } from "@/hooks/redux/useToast";
import { useUserData } from "@/hooks/redux/useUserData";
import { DEMO_WRITE_MESSAGE } from "@/lib/demo/demoUser";
import {
    estimateThickness,
    estimateThicknessByPages,
    getSpineImageUrl,
    loadSpineRatio,
} from "@/utils/book/spineThickness";

// components
import PlaceOnBookshelfPopup from "./popup/placeOnBookshelfPopup";

// 도서 상세의 "내 책장에 꽂기" 버튼
export default function PlaceOnBookshelfButton({ itemId, bookTitle, size, pages }: PlaceOnBookshelfButtonProps) {
    // 창을 열 때 확인한 책등 비율과 두께 (닫혀 있으면 null)
    const [measured, setMeasured] = useState<{ spineRatio: number | null; thickness: number } | null>(null);
    const { isLogin, isDemo } = useUserData();
    const { setToast } = useToast();

    const openPopup = async () => {
        if (!isLogin) {
            setToast({ message: "로그인이 필요합니다", type: "error" });
            return;
        }
        if (isDemo) {
            setToast({ message: DEMO_WRITE_MESSAGE, type: "error" });
            return;
        }

        const spineRatio = await loadSpineRatio(getSpineImageUrl(itemId));
        const thickness = estimateThickness(size.height, spineRatio) ?? estimateThicknessByPages(pages);
        if (size.width === null || size.height === null || thickness === null) {
            setToast({ message: "크기를 알 수 없어 책장에 꽂을 수 없는 책입니다", type: "error" });
            return;
        }
        setMeasured({ spineRatio, thickness });
    };

    return (
        <>
            <button type="button" className={styles.bookshelfButton} onClick={openPopup}>
                내 책장에 꽂기
            </button>
            {measured && (
                <PlaceOnBookshelfPopup
                    itemId={itemId}
                    bookTitle={bookTitle}
                    spineRatio={measured.spineRatio}
                    thickness={measured.thickness}
                    onClose={() => setMeasured(null)}
                />
            )}
        </>
    );
}
