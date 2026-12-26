import { NextRequest, NextResponse } from "next/server";
import { admin } from "@/lib/firebase/firebaseAdmin";
import { verifySession } from "@/lib/auth/session";
import { getDemoBooks } from "@/lib/demo/books";
import { MonthlyStats, READING_STATUS } from "@/types/library";

export const dynamic = "force-dynamic";

// 연도와 월을 한국 시간 기준으로 표시 (예: "2026.01")
const formatter = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit" });

function toMonthKey(date: Date): string {
    const parts = formatter.formatToParts(date);
    const year = parts.find((part) => part.type === "year")?.value;
    const month = parts.find((part) => part.type === "month")?.value;
    return `${year}.${month?.padStart(2, "0")}`;
}

// 다 읽은 책의 월별 권수 반환
// - 요청할 때마다 서재 전체를 읽으므로, 연도를 옮길 때 다시 요청하지 않도록 모든 연도를 한 번에 반환
export async function GET(req: NextRequest) {
    try {
        const result = await verifySession(req);
        if (result instanceof Response) return result;

        const books = result.isDemo
            ? getDemoBooks()
            : (await admin.firestore().collection("users").doc(result.uid).collection("library").get())
                .docs.map((doc) => doc.data());
        const counts = new Map<string, number>();
        for (const book of books) {
            if (book.status !== READING_STATUS.finished || typeof book.finishedAt !== "string") continue;
            const date = new Date(book.finishedAt);
            if (Number.isNaN(date.getTime())) continue;
            const key = toMonthKey(date);
            counts.set(key, (counts.get(key) ?? 0) + 1);
        }
        const data = Array.from(counts).map(([month, count]) => ({ month, count }))
            .sort((a, b) => a.month.localeCompare(b.month));

        const currentYear = Number(toMonthKey(new Date()).slice(0, 4));
        return NextResponse.json<MonthlyStats>({ currentYear, data }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        console.error("사용자 월별 독서량 조회 실패:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
