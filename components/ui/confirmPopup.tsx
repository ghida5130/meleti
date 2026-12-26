import styles from "./confirmPopup.module.scss";
import { ConfirmPopupProps } from "@/types/props/ui";

// 되돌릴 수 없는 동작을 하기 전에 한 번 더 묻는 창
export default function ConfirmPopup({
    title,
    description,
    confirmLabel,
    isPending,
    onConfirm,
    onClose,
}: ConfirmPopupProps) {
    return (
        <div className={styles.popupArea}>
            <div className={styles.popup} role="alertdialog" aria-label={title}>
                <h3>{title}</h3>
                <p>{description}</p>
                <div className={styles.buttons}>
                    <button type="button" onClick={onClose} disabled={isPending}>
                        취소
                    </button>
                    <button type="button" className={styles.confirmButton} onClick={onConfirm} disabled={isPending}>
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
