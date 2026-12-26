import CommunityQuotePostPage from "@/components/pages/community/communityQuotePostPage";

export const metadata = {
    title: "Meleti - 글귀 작성",
};

export default function CreateQuotePost({ searchParams }: { searchParams: { itemId?: string } }) {
    return <CommunityQuotePostPage baseItemId={searchParams.itemId} />;
}
