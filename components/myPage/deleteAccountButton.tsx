"use client";

import { useState } from "react";

// hooks & utils
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";
import { useToast } from "@/hooks/redux/useToast";
import { useUserData } from "@/hooks/redux/useUserData";
import { DEMO_WRITE_MESSAGE } from "@/lib/demo/demoUser";

// components
import ConfirmPopup from "@/components/ui/confirmPopup";

export default function DeleteAccountButton({ className }: { className: string }) {
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const { isDemo } = useUserData();
    const { setToast } = useToast();

    const { mutate: deleteAccount, isPending } = useSecureMutation<{ success: boolean }, void>(
        "DELETE",
        "/api/users/account",
        {
            // 화면에 남아 있는 내 정보도 모두 사라지도록 페이지를 새로 불러옴
            onSuccess: () => window.location.replace("/"),
            onError: (error) => setToast({ message: error.message, type: "error" }),
        }
    );

    return (
        <>
            <button
                type="button"
                className={className}
                onClick={() => {
                    if (isDemo) setToast({ message: DEMO_WRITE_MESSAGE, type: "error" });
                    else setIsPopupOpen(true);
                }}
            >
                회원 탈퇴
            </button>
            {isPopupOpen && (
                <ConfirmPopup
                    title="정말 탈퇴할까요?"
                    description={
                        "서재, 책장, 글귀, 프로필 사진과 계정이 바로 지워지고 되돌릴 수 없습니다.\n보낸 의견은 내용만 남고 보낸 사람 정보는 지워집니다."
                    }
                    confirmLabel="탈퇴"
                    isPending={isPending}
                    onConfirm={() => deleteAccount()}
                    onClose={() => setIsPopupOpen(false)}
                />
            )}
        </>
    );
}
