import Link from "next/link";
import styles from "./adminPage.module.scss";
import { ReportedQuote } from "@/types/report";
import Toast from "@/components/ui/toast";
import ReportActions from "@/components/admin/reportActions";

// 관리자 화면 (PC 전용)
export default function AdminPage({ reportedQuotes }: { reportedQuotes: ReportedQuote[] }) {
    return (
        <main className={styles.wrap}>
            <header className={styles.header}>
                <h1>Meleti 관리자</h1>
                <Link href="/">서비스로 돌아가기</Link>
            </header>

            <h2>처리할 신고 {reportedQuotes.length}건</h2>
            {reportedQuotes.length ? (
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>글귀</th>
                            <th>작성자</th>
                            <th>신고 내용</th>
                            <th>처리</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reportedQuotes.map(({ quoteId, quote, reports }) => (
                            <tr key={quoteId}>
                                <td>
                                    <p className={styles.text}>{quote?.text ?? "작성자가 이미 삭제한 글귀입니다."}</p>
                                    {quote && (
                                        <p className={styles.subText}>
                                            {quote.bookTitle} · {quote.isPublic ? "공개" : "비공개"}
                                        </p>
                                    )}
                                </td>
                                <td>{quote?.authorName ?? "-"}</td>
                                <td>
                                    <ul>
                                        {reports.map((report) => (
                                            <li key={report.createdAt}>
                                                {report.reason}{" "}
                                                <span className={styles.subText}>
                                                    {new Date(report.createdAt).toLocaleString("ko-KR", {
                                                        timeZone: "Asia/Seoul",
                                                    })}
                                                </span>
                                                {report.text !== quote?.text && (
                                                    <p className={styles.subText}>신고 당시: {report.text}</p>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </td>
                                <td>
                                    <ReportActions quoteId={quoteId} isQuoteDeleted={!quote} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p className={styles.subText}>처리할 신고가 없습니다.</p>
            )}
            {/* 확인 창과 안내 문구를 화면 가운데에 표시 */}
            <div className={styles.popupArea}>
                <Toast />
                <div id="popup-root" />
            </div>
        </main>
    );
}
