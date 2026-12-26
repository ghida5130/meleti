// YES24 Open API 도서 응답 중 서비스에서 사용하는 필드
// - subTitle 이하 필드는 detail=Y로 요청했을 때만 내려옴
export interface Yes24GoodsInfo {
    itemId: number;
    title: string;
    author: string;
    goodsSortNm: string;
    publisher: string;
    isbn13: string;
    shopPrice: number;
    salePrice: number;
    publishDate: string;
    cover: string;
    sideCover: string;
    backCover: string;
    link: string;
    contentDetail: {
        bookIntroduction: string | null;
    } | null;
    subTitle?: string;
    pages?: number | null;
    weight?: number | null;
    width?: number | null;
    length?: number | null;
    height?: number | null;
    starScore?: number;
}

// 도서 목록 (베스트셀러, 신간, 스테디셀러)
export interface Yes24ItemsType {
    itemId: number;
    title: string;
    author: string;
    cover: string;
}

// 도서 검색 결과
export interface Yes24SearchResultType {
    itemId: number;
    title: string;
    author: string;
    publisher: string;
    publishDate: string;
    starScore: number;
    cover: string;
}

// 도서 검색 응답 - hasMore: 다음 페이지가 더 있는지
export interface Yes24SearchResponse {
    items: Yes24SearchResultType[];
    hasMore: boolean;
}

export interface Yes24ItemLookupType {
    itemId: number;
    title: string;
    subTitle: string;
    author: string;
    publisher: string;
    publishDate: string;
    isbn13: string | null;
    description: string;
    cover: string;
    sideCover: string;
    backCover: string;
    goodsSortNm: string;
    link: string;
    pages: number | null;
    weight: number | null;
    // 도서 크기 (단위: mm)
    size: {
        width: number | null;
        height: number | null;
        thickness: number | null;
    };
}

export interface Yes24RelatedBooksType {
    // 같은 작가의 다른 책
    authorBooks: Yes24ItemsType[];
    // 같은 분야의 베스트셀러 (분야를 알 수 없으면 전체 베스트셀러)
    categoryBooks: Yes24ItemsType[];
}
