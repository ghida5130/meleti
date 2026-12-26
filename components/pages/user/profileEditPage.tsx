"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./profileEditPage.module.scss";

// hooks & utils
import { useUserData } from "@/hooks/redux/useUserData";
import { useToast } from "@/hooks/redux/useToast";
import { useSecureMutation } from "@/hooks/queries/useSecureMutation";
import { NICKNAME_MAX_LENGTH, NICKNAME_MIN_LENGTH } from "@/utils/user/nickname";

// components
import PageTitle from "@/components/ui/pageTitle";
import DeleteAccountButton from "@/components/myPage/deleteAccountButton";

// public
import defaultProfileImage from "@/public/myPage/defaultProfileImage.webp";

// 개인정보 관리 화면 - 프로필 사진 변경으로 이동하거나 닉네임을 변경
export default function ProfileEditPage() {
    const { uid, nickname: currentNickname, userEmail, userImage, isDemo, setUserData } = useUserData();
    const { setToast } = useToast();
    // 입력하기 전에는 현재 닉네임을 표시
    const [editedNickname, setEditedNickname] = useState<string | null>(null);
    const nickname = editedNickname ?? currentNickname ?? "";

    const { mutate: changeNickname, isPending } = useSecureMutation<{ nickname: string }, { nickname: string }>(
        "POST",
        "/api/users/profile",
        {
            onSuccess: (data) => {
                if (uid) setUserData({ uid, nickname: data.nickname, email: userEmail, userImage, isDemo });
                setToast({ message: "닉네임을 변경했습니다.", type: "success" });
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
                    changeNickname({ nickname });
                }}
            >
                <label htmlFor="profile-nickname">닉네임</label>
                <input
                    id="profile-nickname"
                    value={nickname}
                    onChange={(e) => setEditedNickname(e.target.value)}
                    minLength={NICKNAME_MIN_LENGTH}
                    maxLength={NICKNAME_MAX_LENGTH}
                    required
                />
                <p className={styles.guide}>글귀를 공개하면 작성자로 표시되는 이름이에요.</p>
                <p className={styles.label}>이메일</p>
                <p className={styles.email}>{userEmail ?? "-"}</p>
                <button type="submit" disabled={isPending || nickname.trim() === currentNickname}>
                    {isPending ? "저장 중..." : "저장"}
                </button>
            </form>
            <DeleteAccountButton className={styles.deleteAccountButton} />
        </div>
    );
}
