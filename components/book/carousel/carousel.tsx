"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./carousel.module.scss";
import Image from "next/image";
import Link from "next/link";

// types
import { Yes24ItemsType } from "@/types/yes24";

// 책 표지를 가로로 넘겨 보는 목록 (마우스로 끌어서도 넘길 수 있음)
export default function Carousel({ data }: { data: Yes24ItemsType[] }) {
    const containerRef = useRef<HTMLUListElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);
    const [dragDistance, setDragDistance] = useState(0);

    const handleMouseDown = (e: React.MouseEvent) => {
        const container = containerRef.current;
        if (!container) return;

        setIsDragging(true);
        setStartX(e.pageX - container.offsetLeft);
        setScrollLeft(container.scrollLeft);
        setDragDistance(0);
        container.classList.add("dragging");
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (!isDragging) return;

        const container = containerRef.current;
        if (!container) return;

        const x = e.pageX - container.offsetLeft;
        const walk = (x - startX) * 1; // 드래그 속도 조정
        container.scrollLeft = scrollLeft - walk;

        setDragDistance(Math.abs(x - startX));
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        containerRef.current?.classList.remove("dragging");
    };

    const handleClick = (e: React.MouseEvent) => {
        if (dragDistance > 5) {
            e.preventDefault();
            e.stopPropagation();
        }
    };
    useEffect(() => {
        if (!containerRef.current) return;
        document.addEventListener("mouseup", handleMouseUp);
        document.addEventListener("mousemove", handleMouseMove);

        return () => {
            document.removeEventListener("mouseup", handleMouseUp);
            document.removeEventListener("mousemove", handleMouseMove);
        };
    }, [isDragging]);

    return (
        <div className={styles.wrap} onDragStart={(e) => e.preventDefault()}>
            <ul className={styles.list} ref={containerRef} onMouseDown={handleMouseDown}>
                {data.map((val) => {
                    // "저자 저/역자 역" 형태에서 첫 번째 저자 표기만 표시
                    const author = val.author.split("/")[0];
                    return (
                        <li key={val.itemId}>
                            <Link href={`/book/${val.itemId}`} onClick={handleClick}>
                                <div className={styles.bookImage}>
                                    <Image src={val.cover} alt="" fill sizes="130px" />
                                </div>
                                <p className={styles.bookTitle}>{val.title}</p>
                                <p className={styles.bookAuthor}>{author}</p>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
