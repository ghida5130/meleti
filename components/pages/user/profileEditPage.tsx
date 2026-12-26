"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./profileEditPage.module.scss";

// hooks & utils
import { useUserData } from "@/hooks/redux/useUserData";
import { useToast } from "@/hooks/redux/useToast";
import { useSecurePostMutation } from "@/hooks/queries/useSecurePostMutation";

// components
import PageTitle from "@/components/ui/pageTitle";

// public
import defaultProfileImage from "@/public/myPage/defaultProfileImage.webp";

// 개인정보 관리 화면 - 프로필 사진 변경으로 이동하거나 이름을 변경
export default function ProfileEditPage() {
    const { uid, userName, userEmail, userImage, isDemo, setUserData } = useUserData();
    const { setToast } = useToast();
    // 입력하기 전에는 현재 이름을 표시
    const [editedName, setEditedName] = useState<string | null>(null);
    const name = editedName ?? userName ?? "";

    const { mutate: changeName, isPending } = useSecurePostMutation<{ name: string }, { name: string }>(
        "/api/users/profile",
        {
            onSuccess: (data) => {
                if (uid) setUserData({ uid, name: data.name, email: userEmail, userImage, isDemo });
                setToast({ message: "이름을 변경했습니다.", type: "success" });
            },
            onError: (error) => setToast({ message: error.message, type: "error" }),
        }
    );

    return (
        <div className={styles.wrap}>
            <PageTitle title="개인정보 관리" />
            <div className={styles.profileImageArea}>
                <Image src={userImage ?? defaultProfileImage} alt="프로필 사진" width={88} height={88} />
                <Link href="/user/profile/image/edit">프로필 사진 변경</Link>
            </div>
            <form
                className={styles.form}
                onSubmit={(e) => {
                    e.preventDefault();
                    changeName({ name });
                }}
            >
                <label htmlFor="profile-name">이름</label>
                <input
                    id="profile-name"
                    value={name}
                    onChange={(e) => setEditedName(e.target.value)}
                    maxLength={20}
                    required
                />
                <p className={styles.label}>이메일</p>
                <p className={styles.email}>{userEmail ?? "-"}</p>
                <button type="submit" disabled={isPending || name.trim() === userName}>
                    {isPending ? "저장 중..." : "저장"}
                </button>
            </form>
        </div>
    );
}
