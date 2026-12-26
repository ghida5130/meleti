import Image from "next/image";
import styles from "@/components/login/login.module.scss";

// public
import logoImage from "@/public/ui/meletiLogo.png";

// components
import LoginButtonGroup from "@/components/login/loginButtonGroup";

export default function LoginPage({ isKakaoFailed }: { isKakaoFailed: boolean }) {
    return (
        <div className={styles.wrap}>
            <Image src={logoImage} alt="Meleti" width={130} />
            <p className={styles.description}>로그인하고 나만의 서재와 독서 기록을 만들어 보세요.</p>
            {isKakaoFailed && (
                <p role="alert" className={styles.errorMessage}>
                    카카오 로그인에 실패했습니다. 다시 시도해 주세요.
                </p>
            )}
            <LoginButtonGroup />
        </div>
    );
}
