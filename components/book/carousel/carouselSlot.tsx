"use client";

import dynamic from "next/dynamic";
import { Yes24ItemsType } from "@/types/yes24";
import CarouselSkeleton from "./carouselSkeleton";

const Carousel = dynamic(() => import("./carousel"), {
    loading: () => <CarouselSkeleton />,
});

export default function CarouselSlot({ data }: { data: Yes24ItemsType[] }) {
    return <Carousel data={data} />;
}
