export interface ConfirmPopupProps {
    title: string;
    description: string;
    confirmLabel: string;
    isPending: boolean;
    onConfirm: () => void;
    onClose: () => void;
}
