import styles from "./bookImageError.module.scss";

export default function BookImageError({ message }: { message: string }) {
    return (
        <div className={styles.bookImageWrap}>
            <p>{message}</p>
        </div>
    );
}
