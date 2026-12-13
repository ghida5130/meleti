import Link from "next/link";
import styles from "./title.module.scss";

// 화면 안의 한 구역 제목 - moreHref를 주면 오른쪽에 "더 보기" 링크 표시
export default function SectionTitle({ title, moreHref }: { title: string; moreHref?: string }) {
    return (
        <div className={styles.sectionTitleArea}>
            <h2 className={styles.sectionTitle}>{title}</h2>
            {moreHref && (
                <Link href={moreHref} className={styles.moreLink}>
                    더 보기
                </Link>
            )}
        </div>
    );
}
