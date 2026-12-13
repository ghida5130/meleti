"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "./bannerSlider.module.scss";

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

const AUTO_SLIDE_MS = 5000;

// 좌우로 넘기는 배너 - 손가락으로 넘기거나 아래 점을 눌러 이동, 일정 시간마다 자동으로 다음 장으로 전환
export default function BannerSlider({ slides }: { slides: BannerSlide[] }) {
    const trackRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const moveTo = (index: number) => {
        const track = trackRef.current;
        if (track) track.scrollTo({ left: track.clientWidth * index, behavior: "smooth" });
    };

    // 넘긴 뒤 다시 일정 시간이 지나면 다음 장으로 이동 (마지막 장 다음은 첫 장)
    useEffect(() => {
        const timer = setTimeout(() => moveTo((activeIndex + 1) % slides.length), AUTO_SLIDE_MS);
        return () => clearTimeout(timer);
    }, [activeIndex, slides.length]);

    const handleScroll = () => {
        const track = trackRef.current;
        if (track) setActiveIndex(Math.round(track.scrollLeft / track.clientWidth));
    };

    return (
        <div className={styles.wrap}>
            <div className={styles.track} ref={trackRef} onScroll={handleScroll}>
                {slides.map((slide) => (
                    <Link key={slide.label} href={slide.href} className={`${styles.slide} ${styles[slide.tone]}`}>
                        <div className={styles.textArea}>
                            <p className={styles.label}>{slide.label}</p>
                            <p className={styles.title}>{slide.title}</p>
                            <p className={styles.description}>{slide.description}</p>
                        </div>
                        {slide.image && (
                            <div className={styles.image}>
                                <Image src={slide.image} alt="" fill sizes="110px" priority />
                            </div>
                        )}
                    </Link>
                ))}
            </div>
            <div className={styles.dots}>
                {slides.map((slide, index) => (
                    <button
                        key={slide.label}
                        className={styles.dot}
                        aria-label={`${index + 1}번째 배너 보기`}
                        aria-current={index === activeIndex}
                        onClick={() => moveTo(index)}
                    />
                ))}
            </div>
        </div>
    );
}
