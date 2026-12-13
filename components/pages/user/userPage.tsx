import styles from "@/components/myPage/mypage.module.scss";
import Link from "next/link";

// components
import MyPageUserInfoArea from "@/components/myPage/myPageUserInfoArea";
import UserMonthlyStatsChart from "@/components/myPage/userMonthlyStatsChart";
import LogoutButton from "@/components/myPage/logoutButton";
import DivideLine from "@/components/ui/divideLine";
import SectionTitle from "@/components/ui/sectionTitle";

export default function UserPage() {
    return (
        <div className={styles.wrap}>
            <MyPageUserInfoArea />
            <DivideLine />
            <section className={styles.chartArea}>
                <SectionTitle title={`${new Date().getFullYear()}년 독서 통계`} />
                <UserMonthlyStatsChart />
            </section>
            <DivideLine />
            <nav className={styles.menuArea}>
                <h2 className={styles.menuTitle}>나의 기록</h2>
                <ul>
                    <li>
                        <Link href="/myshelf">나의 서재</Link>
                    </li>
                    <li>
                        <Link href="/user/quotes">내가 쓴 글귀</Link>
                    </li>
                </ul>
                <h2 className={styles.menuTitle}>계정</h2>
                <ul>
                    <li>
                        <Link href="/user/profile">개인정보 관리</Link>
                    </li>
                    <LogoutButton />
                </ul>
            </nav>
        </div>
    );
}
