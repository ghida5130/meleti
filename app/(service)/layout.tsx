import styles from "./layout.module.scss";

// 하단 메뉴의 첫 내부 이동 시 스타일이 늦게 적용되지 않도록 주요 화면의 CSS를 초기 로드에 포함
import "@/components/mainPage/home.module.scss";
import "@/components/book/carousel/carousel.module.scss";
import "@/components/book/carousel/carouselSkeleton.module.scss";
import "@/components/search/search.module.scss";
import "@/components/myShelf/myShelf.module.scss";
import "@/components/pages/community/communityPage.module.scss";
import "@/components/myPage/myPage.module.scss";
import "@/components/myPage/chartSkeleton.module.scss";
import "@/components/login/login.module.scss";

// components
import Navbar from "@/components/layout/navbar";
import DemoBar from "@/components/layout/demoBar";
import Footer from "@/components/layout/footer";
import Outer from "@/components/layout/outer";
import BottomBar from "@/components/layout/bottomBar";

// 서비스 화면의 공통 레이아웃 (PC에서는 왼쪽에 소개, 오른쪽에 모바일 화면)
export default function ServiceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <div className={styles.pageWrap}>
            <Outer />
            <div className={styles.main}>
                <Navbar />
                <DemoBar />
                {children}
                <Footer />
                <BottomBar />
                {/* 팝업이 그려지는 자리 (components/ui/popup.tsx) */}
                <div id="popup-root" />
            </div>
        </div>
    );
}
