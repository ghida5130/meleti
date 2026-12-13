import Image from "next/image";
import styles from "@/components/login/login.module.scss";

// public
import logoImage from "@/public/ui/meletiLogo.png";

// components
import LoginButtonGroup from "@/components/login/loginButtonGroup";

export default function LoginPage() {
    return (
        <div className={styles.wrap}>
            <Image src={logoImage} alt="Meleti" width={130} />
            <p className={styles.description}>로그인하고 나만의 서재와 독서 기록을 만들어 보세요.</p>
            <LoginButtonGroup />
        </div>
    );
}
