import styles from "./bookshelf.module.scss";
import { ShelfPickerProps } from "@/types/props/bookshelf";
import { MAX_BOOKS_PER_SHELF, MAX_SHELF_INNER_WIDTH } from "@/utils/book/bookshelfLimits";

// 책을 꽂을 단을 고르는 버튼 (자리가 없는 단은 고를 수 없음)
export default function ShelfPicker({ shelves, canAdd, onSelect }: ShelfPickerProps) {
    return (
        <>
            <div className={styles.shelfButtons}>
                {shelves.map((shelf, shelfIndex) => (
                    <button
                        key={shelfIndex}
                        type="button"
                        disabled={!canAdd(shelf.books)}
                        onClick={() => onSelect(shelfIndex)}
                    >
                        {shelfIndex + 1}단{!canAdd(shelf.books) && <span>추가 불가</span>}
                    </button>
                ))}
            </div>
            <p className={styles.pickerGuide}>
                한 단에는 두께 합 {MAX_SHELF_INNER_WIDTH}mm, {MAX_BOOKS_PER_SHELF}권까지 꽂을 수 있습니다.
            </p>
        </>
    );
}
