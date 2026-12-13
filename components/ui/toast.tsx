"use client";

import styles from "./toast.module.scss";

// hooks & utils
import { useToast } from "@/hooks/redux/useToast";

export default function Toast() {
    const { toastVisible, toastMessage } = useToast();

    return (
        <div className={`${styles.wrap} ${!toastVisible && styles.hide}`} role="status">
            <p className={styles.toast}>{toastMessage}</p>
        </div>
    );
}
