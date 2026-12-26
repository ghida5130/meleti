"use client";

import { createPortal } from "react-dom";
import styles from "./popup.module.scss";
import { PopupProps } from "@/types/props/ui";

// 화면을 어둡게 덮고 가운데에 띄우는 창
// - 여백이 있는 화면이나 카드 안에서 열어도 위치가 밀리지 않도록 레이아웃의 popup-root에 그림
export default function Popup({ label, role = "dialog", onClose, children }: PopupProps) {
    return createPortal(
        <div className={styles.popupArea}>
            <div className={styles.popup} role={role} aria-label={label}>
                {onClose && (
                    <button type="button" className={styles.closeButton} aria-label="닫기" onClick={onClose} />
                )}
                <h3>{label}</h3>
                {children}
            </div>
        </div>,
        document.getElementById("popup-root") ?? document.body
    );
}
