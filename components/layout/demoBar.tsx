"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./demoBar.module.scss";

// hooks & utils
import { useUserData } from "@/hooks/redux/useUserData";

// 둘러보기 중임을 알리고 로그인으로 이어 주는 띠
export default function DemoBar() {
    const { isDemo } = useUserData();
    const pathname = usePathname();

    if (!isDemo || pathname === "/login") return null;

    return (
        <div className={styles.wrap}>
            <p>샘플 서재를 둘러보는 중이에요</p>
            <Link href="/login">로그인</Link>
        </div>
    );
}
