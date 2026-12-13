import { Suspense } from "react";
import { fetchYes24Items } from "@/lib/api/fetchYes24Items";
import SectionTitle from "@/components/ui/sectionTitle";
import CarouselSlot from "./carouselSlot";
import CarouselSkeleton from "./carouselSkeleton";

interface BookCarouselSectionProps {
    title: string;
    // YES24 목록 종류 (bestseller, newproductAttention, bestsellerSteady)
    type: string;
    // YES24 분야 번호 (없으면 국내도서 전체)
    categoryId?: string;
}

async function BookCarousel({ type, categoryId }: Omit<BookCarouselSectionProps, "title">) {
    const data = await fetchYes24Items(type, categoryId);

    return <CarouselSlot data={data} />;
}

// 제목과 도서 캐러셀로 이루어진 한 구역 - 분야를 주면 그 분야의 목록으로 가는 "더 보기" 표시
export default function BookCarouselSection({ title, type, categoryId }: BookCarouselSectionProps) {
    return (
        <section>
            <SectionTitle title={title} moreHref={categoryId && `/search/result?categoryId=${categoryId}`} />
            <Suspense fallback={<CarouselSkeleton />}>
                <BookCarousel type={type} categoryId={categoryId} />
            </Suspense>
        </section>
    );
}
