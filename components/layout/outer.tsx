import Image from "next/image";
import styles from "./outer.module.scss";
import Link from "next/link";

import logoImage from "@/public/ui/meletiLogo.png";
import qrImage from "@/public/ui/meletiQr.svg";

// components
import BookshelfGraphic from "./bookshelfGraphic";

export default function Outer() {
    return (
        <div className={styles.wrap}>
            <Link href="/">
                {/* 메인폰트 : 학교안심 우주, 델타폰트 : 나눔스퀘어 라운드 Light */}
                <Image src={logoImage} alt="meleti" width={150}></Image>
            </Link>
            <p>나만의 모바일 서재</p>
            <div className={styles.imageWrap}>
                <BookshelfGraphic />
            </div>
            <p style={{ fontSize: "25px" }}>모바일 접속 QR코드</p>
            <div className={styles.qrWrap}>
                <Image src={qrImage} alt="mobile qr code" width={120} height={120} />
            </div>
        </div>
    );
}
