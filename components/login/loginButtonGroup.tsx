"use client";

import { useEffect, useState } from "react";
import { prepareClientAuth } from "@/lib/firebase/auth";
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
            <LoginButton provider="google" disabled={authStatus !== "ready"} />
            <LoginButton provider="github" disabled={authStatus !== "ready"} />
            {authStatus === "error" && <p role="alert">로그인을 준비하지 못했습니다. 새로고침 후 다시 시도해 주세요.</p>}
            <LoginButton provider="demo" />
        </>
    );
}
