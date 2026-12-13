import CommunityPage from "@/components/pages/community/communityPage";

export const metadata = {
    title: "Meleti - 커뮤니티",
};

// 새로 올라온 글귀가 바로 보이도록 요청마다 새로 조회
export const dynamic = "force-dynamic";

export default function Community() {
    return <CommunityPage />;
}
