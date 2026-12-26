// components
import MainBanner from "@/components/mainPage/mainBanner";
import Content from "@/components/mainPage/content";

// 메인 화면 도서 목록과 오늘의 글귀를 하루에 한 번 갱신 (ISR)
export const revalidate = 86400;

export default function Home() {
    return (
        <div>
            <MainBanner />
            <Content />
        </div>
    );
}
