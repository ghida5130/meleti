"use client";

import Image from "next/image";
import styles from "./myPage.module.scss";

// type
import { CountByStatusType } from "@/types/library";

// hooks & utils
import { useUserData } from "@/hooks/redux/useUserData";
import { useSecureGetQuery } from "@/hooks/queries/useSecureGetQuery";

// public
import defaultProfileImage from "@/public/myPage/defaultProfileImage.webp";

const readingStatuses = [
    { key: "wish", label: "읽고 싶은 책" },
    { key: "reading", label: "읽고 있는 책" },
    { key: "finished", label: "다 읽은 책" },
] as const;

// 마이페이지 맨 위 - 프로필과 독서 상태별 권수
export default function MyPageUserInfoArea() {
    const { userName, userEmail, userImage, isDemo } = useUserData();
    const { data, isLoading } = useSecureGetQuery<CountByStatusType>("/api/users/library/count");

    return (
        <>
            <div className={styles.profileArea}>
                <div className={styles.profileImage}>
                    <Image src={userImage ?? defaultProfileImage} alt="" fill sizes="64px" priority />
                </div>
                <div>
                    <p className={styles.greeting}>
                        반갑습니다, <strong>{userName}</strong>님.
                    </p>
                    <p className={styles.email}>{isDemo ? "샘플 서재를 보고 있어요" : userEmail}</p>
                </div>
            </div>
            <ul className={styles.readingStatusArea}>
                {readingStatuses.map(({ key, label }) => (
                    <li key={key}>
                        <strong>{isLoading ? "-" : (data?.[key] ?? "-")}</strong>
                        <span>{label}</span>
                    </li>
                ))}
            </ul>
        </>
    );
}
