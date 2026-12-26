import CommunityQuoteEditPage from "@/components/pages/community/communityQuoteEditPage";

export const metadata = {
    title: "Meleti - 글귀 수정",
};

export default function EditQuotePost({ params }: { params: { quoteId: string } }) {
    return <CommunityQuoteEditPage quoteId={params.quoteId} />;
}
