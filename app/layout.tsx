import type { Metadata, Viewport } from "next";
import "./tailwind.css";
import "./globals.scss";
import styles from "./layout.module.scss";
import { quoteFont, suit } from "@/lib/fonts";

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

// providers
import { QueryProvider } from "@/providers/queryProvider";
import StoreProvider from "@/providers/storeProvider";

// components
import Navbar from "../components/layout/navbar";
import DemoBar from "@/components/layout/demoBar";
import Footer from "../components/layout/footer";
import Outer from "@/components/layout/outer";
import BottomBar from "../components/layout/bottomBar";
import SessionInitializer from "@/components/auth/sessionInitializer";
import AgentationDevTools from "@/components/agentationDevTools";

export const metadata: Metadata = {
  title: "Meleti - 나만의 모바일 서재",
  description: "나만의 서재를 만들고 독서를 시작해보세요.",
  metadataBase: new URL("https://meleti-sigma.vercel.app"),
  icons: {
    icon: [
      { url: "/icons/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
    ],
    apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180" },
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className={`${suit.className} ${quoteFont.variable}`}>
      <body>
        <div className={styles.pageWrap}>
          <StoreProvider>
            <SessionInitializer />
            <Outer />
            <div className={styles.main}>
              <Navbar />
              <DemoBar />
              <QueryProvider>{children}</QueryProvider>
              <Footer />
              <BottomBar />
            </div>
          </StoreProvider>
        </div>
        <AgentationDevTools />
      </body>
    </html>
  );
}
