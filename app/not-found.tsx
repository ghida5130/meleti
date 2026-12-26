import NotFoundPage from "@/components/pages/notFoundPage";
import styles from "@/components/pages/notFoundPage.module.scss";

export const metadata = {
    title: "Meleti - 페이지를 찾을 수 없습니다",
};

// 어느 화면에도 해당하지 않는 주소의 화면 (서비스 레이아웃 밖이므로 상단, 하단 메뉴 없이 표시)
export default function NotFound() {
    return (
        <main className={styles.standalone}>
            <NotFoundPage />
        </main>
    );
}
