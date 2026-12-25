import styles from "./login.module.scss";
import { FirebaseError } from "firebase/app";

// hooks & utils
import { useUserData } from "@/hooks/redux/useUserData";
import { useToast } from "@/hooks/redux/useToast";
import { signInDemo, signInWithGithub, signInWithGoogle } from "@/lib/firebase/auth";

// 로그인 창을 직접 닫은 경우는 실패로 안내하지 않음
const CANCELED_ERROR_CODES = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

// 로그인 실패 원인에 맞는 안내 문구
function getLoginErrorMessage(errorCode: string) {
    switch (errorCode) {
        case "auth/account-exists-with-different-credential":
            return "같은 이메일로 가입된 계정이 있습니다. 다른 로그인 방법을 이용해 주세요.";
        case "auth/popup-blocked":
            return "로그인 창이 차단되었습니다. 팝업 차단을 해제해 주세요.";
        case "auth/network-request-failed":
            return "네트워크 연결을 확인한 뒤 다시 시도해 주세요.";
        default:
            return "로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.";
    }
}

interface LoginButtonProps {
    provider: "google" | "github" | "demo";
    disabled?: boolean;
}

export default function LoginButton({ provider, disabled }: LoginButtonProps) {
    const { setUserData } = useUserData();
    const { setToast } = useToast();

    const handleLogin = async () => {
        try {
            const signInFn =
                provider === "google" ? signInWithGoogle : provider === "github" ? signInWithGithub : signInDemo;

            const data = await signInFn();
            setUserData({
                uid: data.uid,
                name: data.name,
                email: data.email,
                userImage: data.userImage,
                isDemo: data.isDemo ?? false,
            });
            window.location.href = "/";
        } catch (err) {
            console.log("로그인 실패 : ", err);
            const errorCode = err instanceof FirebaseError ? err.code : "";
            if (CANCELED_ERROR_CODES.includes(errorCode)) return;
            setToast({ message: getLoginErrorMessage(errorCode), type: "error" });
        }
    };

    const getLabel = () => {
        switch (provider) {
            case "google":
                return "Google로 로그인";
            case "github":
                return "GitHub로 로그인";
            case "demo":
                return "테스트 계정으로 로그인";
        }
    };

    return (
        <button type="button" onClick={handleLogin} className={styles.btn} data-provider={provider} disabled={disabled}>
            {getLabel()}
        </button>
    );
}
