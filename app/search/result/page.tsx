import SearchResultPage from "@/components/pages/search/searchResultPage";
import { findBookCategory } from "@/utils/book/bookCategories";

type SearchParams = { query?: string; categoryId?: string };

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
    const title = searchParams.query ?? findBookCategory(searchParams.categoryId)?.name;

    return { title: title ? `Meleti - ${title} 검색결과` : "Meleti - 검색결과" };
}

export default function SearchResult({ searchParams }: { searchParams: SearchParams }) {
    return <SearchResultPage query={searchParams.query?.trim()} categoryId={searchParams.categoryId} />;
}
