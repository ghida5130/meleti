export interface BannerSlide {
    label: string;
    title: string;
    description: string;
    href: string;
    // 오른쪽에 놓이는 이미지 (책 표지 등)
    image?: string;
    // 배경 색조
    tone: "dark" | "brown" | "grey" | "light";
}
