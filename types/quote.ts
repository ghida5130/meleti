// 글귀 - 사용자가 책에서 옮겨 적거나 남긴 문장
export interface Quote {
    id: string;
    // 작성자 (내 글귀인지 구분할 때 사용)
    uid: string;
    // YES24 상품번호 (itemId)
    itemId: string;
    bookTitle: string;
    bookAuthor: string;
    cover: string;
    // 글귀가 있는 쪽수 (적지 않았으면 null)
    page: number | null;
    text: string;
    // true: 커뮤니티에 게시, false: 작성자의 서재에서만 표시
    isPublic: boolean;
    authorName: string;
    authorImage: string | null;
    // 작성 시각 (ISO 문자열)
    createdAt: string;
}

// 글귀 작성 요청
export interface QuoteInput {
    itemId: string;
    bookTitle: string;
    bookAuthor: string;
    cover: string;
    page: number | null;
    text: string;
    isPublic: boolean;
}

// 글귀 수정 요청 (책은 바꿀 수 없음)
export type QuoteEdit = Pick<QuoteInput, "page" | "text" | "isPublic">;

export const QUOTE_MAX_LENGTH = 300;

export type QuoteBook = Pick<QuoteInput, "itemId" | "bookTitle" | "bookAuthor" | "cover">;
