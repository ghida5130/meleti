import { useState } from "react";
import { usePublicGetQuery } from "./usePublicGetQuery";
import { Yes24SearchResponse } from "@/types/yes24";

// 화면 안에서 책을 검색해 고를 때 쓰는 검색 상태 (비교할 책 선택, 글귀 작성)
// - keyword: 입력 중인 검색어, search(): 입력한 검색어로 검색 실행
export function useBookSearch() {
    const [keyword, setKeyword] = useState("");
    const [searchedKeyword, setSearchedKeyword] = useState("");

    const { data, isFetching } = usePublicGetQuery<Yes24SearchResponse>(
        `/api/books/yes24/search?query=${encodeURIComponent(searchedKeyword)}`,
        { enabled: !!searchedKeyword }
    );

    return {
        keyword,
        setKeyword,
        search: () => setSearchedKeyword(keyword.trim()),
        searchedKeyword,
        results: data?.items ?? [],
        isSearching: isFetching,
    };
}
