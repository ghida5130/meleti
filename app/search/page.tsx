import SearchPage from "@/components/pages/search/searchPage";

export const metadata = {
    title: "Meleti - 도서 검색",
};

// 많이 찾는 책 목록을 하루에 한 번 갱신 (ISR)
export const revalidate = 86400;

export default function Search() {
    return <SearchPage />;
}
