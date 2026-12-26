"use client";

import { useEffect, useState } from "react";

// types
import { SpineRatio } from "@/types/bookViewer";
import { BookCompareProps } from "@/types/props/book";

// hooks & utils
import { estimateThickness, estimateThicknessByPages, loadSpineRatio } from "@/utils/book/spineThickness";
import { toXLImageUrl } from "@/utils/book/toXLImageUrl";

// components
import CompareBook3DViewer from "@/components/book/viewer/compareBook3DViewer";
import BookImageError from "@/components/book/viewer/bookImageError";
import BookInfo from "./bookInfo";

// 책등 이미지를 불러와 가로/세로 비율을 반환
function useSpineRatio(sideCover: string): SpineRatio {
    const [spineRatio, setSpineRatio] = useState<SpineRatio>(undefined);

    useEffect(() => {
        let isCanceled = false;
        loadSpineRatio(sideCover).then((ratio) => {
            if (!isCanceled) setSpineRatio(ratio);
        });

        return () => {
            isCanceled = true;
        };
    }, [sideCover]);

    return spineRatio;
}

export default function BookCompare({ book1, book2 }: BookCompareProps) {
    // 3D에 입히는 책등 이미지(XL)와 같은 이미지로 비율을 재야 책등이 늘어나 보이지 않음
    const spineRatio1 = useSpineRatio(toXLImageUrl(book1.sideCover));
    const spineRatio2 = useSpineRatio(toXLImageUrl(book2.sideCover));

    // 책등 이미지가 없는 책은 쪽수로 추정
    const thickness1 = estimateThickness(book1.size.height, spineRatio1) ?? estimateThicknessByPages(book1.pages);
    const thickness2 = estimateThickness(book2.size.height, spineRatio2) ?? estimateThicknessByPages(book2.pages);

    const renderViewer = () => {
        if (spineRatio1 === undefined || spineRatio2 === undefined) {
            return <BookImageError message="책 크기를 확인하는 중입니다." />;
        }

        const { width: width1, height: height1 } = book1.size;
        const { width: width2, height: height2 } = book2.size;

        // 두 책 중 하나라도 가로, 세로, 두께를 알 수 없으면 비교 불가
        if (
            width1 === null ||
            height1 === null ||
            thickness1 === null ||
            width2 === null ||
            height2 === null ||
            thickness2 === null
        ) {
            return <BookImageError message="크기 정보가 부족해 두 책을 비교할 수 없습니다." />;
        }

        return (
            <CompareBook3DViewer
                book1={{
                    title: book1.title,
                    cover: toXLImageUrl(book1.cover),
                    sideCover: spineRatio1 === null ? null : toXLImageUrl(book1.sideCover),
                    backCover: toXLImageUrl(book1.backCover),
                    width: width1,
                    height: height1,
                    thickness: thickness1,
                }}
                book2={{
                    title: book2.title,
                    cover: toXLImageUrl(book2.cover),
                    sideCover: spineRatio2 === null ? null : toXLImageUrl(book2.sideCover),
                    backCover: toXLImageUrl(book2.backCover),
                    width: width2,
                    height: height2,
                    thickness: thickness2,
                }}
            />
        );
    };

    return (
        <div>
            {renderViewer()}
            <BookInfo book1={book1} book2={book2} thickness1={thickness1} thickness2={thickness2} />
        </div>
    );
}
