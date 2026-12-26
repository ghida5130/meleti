import { fetchYes24Items } from "@/lib/api/fetchYes24Items";
import BannerSlider from "./bannerSlider";
import { BannerSlide } from "@/types/mainPage";

// 메인 화면 맨 위 배너 - 서비스 기능 소개와 이번 주 베스트셀러 1위를 번갈아 표시
export default async function MainBanner() {
    const [bestseller] = await fetchYes24Items("bestseller");

    const slides: BannerSlide[] = [
        {
            label: "3D 책 크기 비교",
            title: "책의 실제 크기,\n사기 전에 먼저 확인하세요",
            description: "두 권을 나란히 놓고 3D로 비교해 보세요.",
            href: "/search",
            tone: "dark",
        },
        {
            label: "이번 주 베스트셀러 1위",
            title: bestseller.title,
            description: bestseller.author.split("/")[0],
            href: `/book/${bestseller.itemId}`,
            image: bestseller.cover,
            tone: "brown",
        },
        {
            label: "3D 책장",
            title: "내 책장에 꽂힌 모습을\n미리 그려 보세요",
            description: "서재의 책을 책장에 꽂아 볼 수 있어요.",
            href: "/myshelf/bookshelf",
            tone: "grey",
        },
        {
            label: "커뮤니티",
            title: "책에서 건져 올린\n문장들을 함께 읽어요",
            description: "마음에 남은 글귀를 남기고 나눠 보세요.",
            href: "/community",
            tone: "light",
        },
    ];

    return <BannerSlider slides={slides} />;
}
