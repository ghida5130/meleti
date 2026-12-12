import Image from "next/image";
import styles from "@/components/mainPage/home.module.scss";

// public
import testImage from "@/public/ui/study.jpg";

// components
import Content from "@/components/mainPage/content";

// 메인 화면 도서 목록을 하루에 한 번 갱신 (ISR)
export const revalidate = 86400;

export default async function Home() {
    return (
        <div>
            <div className={styles.bannerArea}>
                <Image
                    src={testImage}
                    alt=""
                    fill
                    style={{ objectFit: "cover" }}
                    sizes="600px"
                    priority
                    fetchPriority="high"
                />
            </div>
            <Content />
        </div>
    );
}
