import { Suspense } from "react";
import styles from "./home.module.scss";

// hooks & utils
import { fetchYes24Items } from "@/lib/api/fetchYes24Items";

// components
import SectionTitle from "../ui/sectionTitle";
import CarouselSlot from "./carouselSlot";
import CarouselSkeleton from "../skeletons/carouselSkeleton";

const sections = [
    { type: "bestseller", title: "베스트 셀러" },
    { type: "newproductAttention", title: "주목할만한 신간" },
    { type: "bestsellerSteady", title: "스테디셀러" },
];

async function CarouselSection({ type }: { type: string }) {
    const data = await fetchYes24Items(type);

    return <CarouselSlot data={data} />;
}

export default function Content() {
    return (
        <div className={styles.content}>
            {sections.map(({ type, title }) => (
                <section key={type}>
                    <SectionTitle title={title} />
                    <Suspense fallback={<CarouselSkeleton />}>
                        <CarouselSection type={type} />
                    </Suspense>
                </section>
            ))}
            <p style={{ fontSize: "14px", padding: "20px 0" }}>도서 정보 제공: YES24</p>
        </div>
    );
}
