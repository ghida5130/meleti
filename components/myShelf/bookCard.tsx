import Image from "next/image";
import Link from "next/link";
import styles from "./myShelf.module.scss";
import { UsersBookInfo } from "@/types/library";

// 서재 목록의 책 한 권 (표지와 제목)
export default function BookCard({ val }: { val: UsersBookInfo }) {
    return (
        <Link className={styles.bookCard} href={`/myshelf/detail/${val.id}`}>
            <div className={styles.bookCoverArea}>
                <Image
                    src={val.cover}
                    alt={`${val.title} cover image`}
                    fill
                    sizes="200px"
                    style={{ objectFit: "cover", objectPosition: "top" }}
                />
            </div>
            <p>{val.title}</p>
        </Link>
    );
}
