import Link from "next/link";
import styles from "./notFoundPage.module.scss";

// 주소가 잘못되었거나 없는 책을 열었을 때의 화면
export default function NotFoundPage() {
    return (
        <div className={styles.wrap}>
            <h1>페이지를 찾을 수 없습니다</h1>
            <p>주소가 잘못되었거나 더 이상 볼 수 없는 페이지입니다.</p>
            <div className={styles.buttons}>
                <Link href="/" className={styles.homeButton}>
                    홈으로 가기
                </Link>
                <Link href="/search" className={styles.searchButton}>
                    책 검색하기
                </Link>
            </div>
        </div>
    );
}
