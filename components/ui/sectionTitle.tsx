import styles from "./title.module.scss";

// 화면 안의 한 구역 제목
export default function SectionTitle({ title }: { title: string }) {
    return <h2 className={styles.sectionTitle}>{title}</h2>;
}
