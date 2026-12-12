import Image from "next/image";
import Link from "next/link";
import styles from "./searchResultPage.module.scss";
import { Yes24SearchResultType } from "@/types/yes24";

export default async function SearchResultPage({ query }: { query: string | undefined }) {
    const searchResultResponse = await fetch(`${process.env.SERVER_BASE_URL}/api/books/yes24/search?query=${query}`);
    const searchResultData: Yes24SearchResultType[] = await searchResultResponse.json();

    return (
        <div className={styles.wrap}>
            <div className={styles.header}>
                <p style={{ fontSize: "20px" }}>
                    <span style={{ fontSize: "25px" }}>&quot;{query}&quot;</span> 검색 결과
                </p>
            </div>
            <div className={styles.main}>
                {searchResultData.length !== 0 ? (
                    searchResultData.map((val) => {
                        // 정가 대비 판매가 할인율
                        const discountRate = val.shopPrice > 0 ? Math.round((1 - val.salePrice / val.shopPrice) * 100) : 0;
                        return (
                            <Link href={`/book/${val.itemId}`} className={styles.item} key={val.itemId}>
                                <div className={styles.bookCoverImage}>
                                    <Image
                                        src={val.cover}
                                        alt={`${val.title} book cover`}
                                        fill
                                        sizes="120px"
                                        style={{ objectFit: "cover", objectPosition: "top" }}
                                    />
                                </div>
                                <div className={styles.bookInfo}>
                                    <p style={{ fontSize: "18px" }}>⭐ {val.starScore || "-"}</p>
                                    <p style={{ fontSize: "18px", fontWeight: "700" }}>{val.title}</p>
                                    <p style={{ fontSize: "14px" }}>
                                        <span>{val.author}</span> | <span>{val.publisher}</span> |{" "}
                                        <span>{val.publishDate}</span>
                                    </p>
                                    <p>
                                        <span style={{ fontSize: "14px" }}>
                                            정가 {val.shopPrice.toLocaleString()}원 →{" "}
                                        </span>
                                        <span style={{ fontWeight: "600", color: "rgb(60, 133, 228)" }}>
                                            {val.salePrice.toLocaleString()}원
                                            {discountRate > 0 && ` (${discountRate}% 할인)`}
                                        </span>
                                    </p>
                                </div>
                            </Link>
                        );
                    })
                ) : (
                    <p>검색 결과가 없습니다.</p>
                )}
            </div>
            <p style={{ fontSize: "14px" }}>도서 정보 제공: YES24</p>
        </div>
    );
}
