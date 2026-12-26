import styles from "@/components/myShelf/myShelf.module.scss";

// components
import MyShelfClient from "@/components/myShelf/myShelfClient";

export default function MyShelfPage() {
    return (
        <div className={styles.wrap}>
            <MyShelfClient />
        </div>
    );
}
