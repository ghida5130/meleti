import localFont from "next/font/local";
import { Gowun_Batang } from "next/font/google";

export const suit = localFont({
    src: [
        { path: "../public/fonts/SUIT-Regular.woff2", weight: "400", style: "normal" },
        { path: "../public/fonts/SUIT-Medium.woff2", weight: "500", style: "normal" },
        { path: "../public/fonts/SUIT-SemiBold.woff2", weight: "600", style: "normal" },
        { path: "../public/fonts/SUIT-Bold.woff2", weight: "700", style: "normal" },
        { path: "../public/fonts/SUIT-ExtraBold.woff2", weight: "800", style: "normal" },
    ],
    display: "swap",
    preload: true,
});

// 글귀에만 쓰는 명조 계열 글꼴 (CSS에서는 var(--font-quote)로 사용)
export const quoteFont = Gowun_Batang({
    weight: ["400", "700"],
    subsets: ["latin"],
    display: "swap",
    preload: false,
    variable: "--font-quote",
});
