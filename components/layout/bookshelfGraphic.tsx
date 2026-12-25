import styles from "./bookshelfGraphic.module.scss";

// 책이 놓이는 선반 윗면의 높이
const FLOOR_Y = 168;

type Book = {
    x: number;
    width: number;
    height: number;
    color: string;
    // 제목과 장식의 색
    ink: string;
    title?: string;
    // 책등 장식 (lines: 위아래 가는 선, label: 제목 종이, band: 아래쪽 띠지)
    detail: "lines" | "label" | "band";
    // 설명이 나타날 때 함께 들어 올리는 책
    highlight?: string;
};

const books: Book[] = [
    { x: 44, width: 25, height: 112, color: "#2f2d2b", ink: "#e9dccb", title: "밤의 서재", detail: "lines" },
    { x: 69, width: 31, height: 94, color: "#8a6a52", ink: "#5b4636", detail: "label" },
    { x: 100, width: 18, height: 116, color: "#fbf8f4", ink: "#b98d6c", detail: "band", highlight: styles.quoteBook },
    { x: 118, width: 27, height: 101, color: "#c9b39f", ink: "#5b4636", title: "작은 기록", detail: "lines" },
    { x: 145, width: 20, height: 85, color: "#5b4636", ink: "#e9dccb", detail: "lines" },
    { x: 290, width: 36, height: 90, color: "#6b7466", ink: "#4a5247", title: "긴 이야기", detail: "label", highlight: styles.thicknessBook },
    { x: 326, width: 19, height: 124, color: "#fbf8f4", ink: "#2f2d2b", detail: "band", highlight: styles.heightBook },
    { x: 345, width: 26, height: 103, color: "#b98d6c", ink: "#fbf3ea", title: "오후의 빛", detail: "lines" },
    { x: 371, width: 21, height: 83, color: "#2f2d2b", ink: "#e9dccb", detail: "lines" },
];

// 로고의 λ를 이루는 두 권 (선반에 닿는 모서리를 중심으로 기울임)
const longBook: Book = { x: 255, width: 17, height: 136, color: "#2f2d2b", ink: "#e9dccb", detail: "lines" };
const shortBook: Book = { x: 178, width: 14, height: 65, color: "#b98d6c", ink: "#fbf3ea", detail: "lines" };

// 단색 면으로 그린 책등 (오른쪽 그늘 한 면으로만 두께를 표현)
const BookSpine = ({ x, width, height, color, ink, title, detail }: Book) => {
    const top = FLOOR_Y - height;
    const right = x + width;

    return (
        <g>
            <rect x={x} y={top} width={width} height={height} rx="2" fill={color} />

            {detail === "lines" && (
                <path d={`M${x} ${top + 12}H${right}M${x} ${FLOOR_Y - 11}H${right}`} stroke={ink} strokeOpacity="0.75" />
            )}
            {detail === "label" && (
                <rect x={x + 7} y={top + 15} width={width - 14} height={title ? height - 34 : 26} rx="1" fill="#f6ede3" />
            )}
            {detail === "band" && <rect x={x} y={FLOOR_Y - 34} width={width} height="24" fill={ink} />}

            {title && (
                <text x={x + width / 2} y={top + height / 2 - (detail === "label" ? 2 : 0)} className={styles.title} fill={ink}>
                    {title}
                </text>
            )}

            <path
                d={`M${right - width * 0.24} ${top}H${right - 2}Q${right} ${top} ${right} ${top + 2}V${FLOOR_Y}H${right - width * 0.24}Z`}
                className={styles.shade}
            />
        </g>
    );
};

// 서비스 특징을 표현한 책장 그림
// - 가운데 두 권은 서로 기대어 로고의 λ 모양을 이룸
// - 책이 꽂힌 뒤 책의 높이, 두께, 글귀가 번갈아 나타남
export default function BookshelfGraphic() {
    return (
        <svg
            viewBox="0 0 448 200"
            role="img"
            aria-label="선반에 꽂힌 책들의 높이와 두께, 글귀를 보여주는 그림"
            className={styles.graphic}
        >
            <rect width="448" height="200" className={styles.background} />
            <rect x="26" y={FLOOR_Y} width="396" height="6" rx="1.5" className={styles.shelf} />

            <g className={styles.books}>
                {books.map((book, index) => (
                    <g key={book.x} className={styles.book} style={{ animationDelay: `${index * 0.1}s` }}>
                        <g className={book.highlight}>
                            <BookSpine {...book} />
                        </g>
                    </g>
                ))}
                <g className={styles.shortBook}>
                    <BookSpine {...shortBook} />
                </g>
                <g className={styles.longBook}>
                    <BookSpine {...longBook} />
                </g>
            </g>

            {/* 책의 높이 */}
            <g className={`${styles.note} ${styles.heightNote}`}>
                <path d="M350 39H402" className={styles.guide} />
                <path d="M404 39H412M408 39V163M404 163H412" className={styles.measure} />
                <text x="408" y="30" className={styles.measureText}>
                    225mm
                </text>
            </g>

            {/* 책의 두께 */}
            <g className={`${styles.note} ${styles.thicknessNote}`}>
                <path d="M290 62V70M290 66H326M326 62V70" className={styles.measure} />
                <text x="303" y="55" className={styles.measureText}>
                    34mm
                </text>
            </g>

            {/* 책에서 꺼낸 글귀 */}
            <g className={`${styles.note} ${styles.quoteNote}`}>
                <path
                    d="M61 10H157A7 7 0 0 1 164 17V30A7 7 0 0 1 157 37H113.5L109 43L104.5 37H61A7 7 0 0 1 54 30V17A7 7 0 0 1 61 10Z"
                    fill="#fff"
                />
                <text x="109" y="27.8" className={styles.quoteText}>
                    오래 머문 문장
                </text>
            </g>
        </svg>
    );
}
