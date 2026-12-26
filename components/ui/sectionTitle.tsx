import Link from "next/link";
import styles from "./title.module.scss";

// 화면 안의 한 구역 제목 - moreHref를 주면 오른쪽에 "더 보기" 링크 표시, children은 제목 오른쪽에 놓이는 버튼 등
export default function SectionTitle({
    title,
    moreHref,
    children,
}: {
    title: string;
    moreHref?: string;
    children?: React.ReactNode;
}) {
    return (
        <div className={styles.sectionTitleArea}>
            <h2 className={styles.sectionTitle}>{title}</h2>
            {moreHref && (
                <Link href={moreHref} className={styles.moreLink}>
                    더 보기
                </Link>
            )}
            {children}
        </div>
    );
}
