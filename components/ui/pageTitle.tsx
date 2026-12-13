import styles from "./title.module.scss";

// 화면 맨 위의 제목 - children은 제목 오른쪽에 놓이는 버튼 등
export default function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
    return (
        <div className={styles.pageTitleArea}>
            <h1 className={styles.pageTitle}>{title}</h1>
            {children}
        </div>
    );
}
