"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import styles from "./login.module.scss";
import { prepareClientAuth } from "@/lib/firebase/auth";
import kakaoIcon from "@/public/login/kakao.svg";
// components
import LoginButton from "./loginButton";

export default function LoginButtonGroup() {
    const [authStatus, setAuthStatus] = useState<"loading" | "ready" | "error">("loading");

    useEffect(() => {
        prepareClientAuth().then(
            () => setAuthStatus("ready"),
            () => setAuthStatus("error"),
        );
    }, []);

    return (
        <>
            {/* 카카오는 팝업 없이 서버가 카카오 로그인 화면으로 이동시킴 */}
            <a href="/api/auth/kakao" className={styles.btn} data-provider="kakao">
                <Image src={kakaoIcon} alt="" width={18} height={18} />
                카카오 로그인
            </a>
            <LoginButton provider="google" disabled={authStatus !== "ready"} />
            <LoginButton provider="github" disabled={authStatus !== "ready"} />
            {authStatus === "error" && <p role="alert">로그인을 준비하지 못했습니다. 새로고침 후 다시 시도해 주세요.</p>}
            <LoginButton provider="demo" />
            <p className={styles.demoGuide}>샘플 서재로 모든 화면을 볼 수 있어요. 바꾼 내용은 저장되지 않아요.</p>
        </>
    );
}
