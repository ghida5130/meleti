import styles from "./pageSkeleton.module.scss";

// 화면 데이터를 기다리는 동안 보여 주는 뼈대 (각 경로의 loading.tsx에서 사용)

// 도서 상세·비교처럼 위에 큰 그림이 있고 아래에 정보가 이어지는 화면
export function BookPageSkeleton() {
    return (
        <div className={styles.wrap} role="status" aria-label="불러오는 중">
            <div className={styles.viewer} />
            <div className={styles.titleLine} />
            <div className={styles.line} />
            <div className={styles.shortLine} />
            <div className={styles.card} />
        </div>
    );
}

// 커뮤니티처럼 제목 아래에 카드가 이어지는 화면
export function ListPageSkeleton() {
    return (
        <div className={styles.wrap} role="status" aria-label="불러오는 중">
            <div className={styles.titleLine} />
            <div className={styles.shortLine} />
            {[0, 1, 2].map((index) => (
                <div className={styles.card} key={index} />
            ))}
        </div>
    );
}
