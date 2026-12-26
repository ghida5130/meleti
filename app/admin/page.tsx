import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { verifyAdmin } from "@/lib/auth/admin";
import { getOpenReports } from "@/lib/reports/reports";
import { getOpenFeedback } from "@/lib/feedback/feedback";
import AdminPage from "@/components/pages/admin/adminPage";

export const metadata = {
    title: "Meleti - 관리자",
    robots: { index: false, follow: false },
};

// 관리자가 아니면 페이지가 있다는 것도 알 수 없도록 404로 응답
export default async function Admin() {
    const session = await verifyAdmin({ headers: headers() });
    if (session instanceof Response) notFound();

    const [reportedQuotes, feedbackList] = await Promise.all([getOpenReports(), getOpenFeedback()]);
    return <AdminPage reportedQuotes={reportedQuotes} feedbackList={feedbackList} />;
}
