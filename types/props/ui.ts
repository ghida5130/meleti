import { ReactNode } from "react";

export interface PopupProps {
    // 창의 제목
    label: string;
    role?: "dialog" | "alertdialog";
    // 있으면 오른쪽 위에 닫기 버튼을 표시
    onClose?: () => void;
    children: ReactNode;
}

export interface ConfirmPopupProps {
    title: string;
    description: string;
    confirmLabel: string;
    isPending: boolean;
    onConfirm: () => void;
    onClose: () => void;
}
