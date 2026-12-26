"use client";

import { useState } from "react";
import { XAxis, YAxis, ResponsiveContainer, Bar, BarChart, CartesianGrid, Cell } from "recharts";
import styles from "./myPage.module.scss";

// types
import { MonthlyStats } from "@/types/library";

// hooks & utils
import { useSecureGetQuery } from "@/hooks/queries/useSecureGetQuery";

// components
import SectionTitle from "@/components/ui/sectionTitle";
import ChartSkeleton from "./chartSkeleton";

const colors = ["#8a6a52", "#b5a293", "#d6cdc5"];

function fillMissingMonths(data: MonthlyStats["data"], year: number) {
    const filled: { month: string; count: number }[] = [];

    for (let i = 1; i <= 12; i++) {
        const key = `${year}.${String(i).padStart(2, "0")}`; // 예: "2024.01"
        const label = `${i}월`; // 예: "1월"
        const found = data.find((d) => d.month === key);
        filled.push({ month: label, count: found?.count ?? 0 });
    }

    return filled;
}

// 한 해의 월별 독서량 그래프
function YearChart({ data, year }: { data: MonthlyStats["data"]; year: number }) {
    const chartData = fillMissingMonths(data, year).map((item, index) => ({
        ...item,
        fill: colors[index % colors.length],
    }));
    if (!chartData.some((item) => item.count > 0)) {
        return <p className={styles.emptyChart}>{year}년에 다 읽은 책이 없습니다</p>;
    }

    const maxCount = Math.max(...chartData.map((d) => d.count));
    const rawTicks = Array.from({ length: maxCount + 1 }, (_, i) => i);
    const yTicks = rawTicks.filter((v) => v !== 0);

    return (
        <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ right: 35, bottom: 20, top: 20 }} barCategoryGap={2}>
                <CartesianGrid stroke="#ccc" strokeDasharray="3 3" strokeOpacity={0.6} vertical={false} />
                <Bar dataKey="count">
                    {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                </Bar>
                <XAxis dataKey="month" interval={1} tick={{ fontSize: 14, dy: 4 }} tickLine={false} />
                <YAxis width={45} ticks={yTicks} tick={{ fontSize: 15, dx: -2 }} tickLine={false} />
            </BarChart>
        </ResponsiveContainer>
    );
}

// 월별 독서량 (처음 다 읽은 해부터 올해까지 연도를 옮겨 볼 수 있음)
export default function UserMonthlyStatsChart() {
    const { data: stats, error } = useSecureGetQuery<MonthlyStats>("/api/users/monthly-stats");
    // 연도를 고르기 전에는 올해를 표시
    const [selectedYear, setSelectedYear] = useState<number | null>(null);

    if (error) return <div>에러: {error.message}</div>;
    if (!stats) {
        return (
            <>
                <SectionTitle title="독서 통계" />
                <ChartSkeleton />
            </>
        );
    }

    const { currentYear, data } = stats;
    const year = selectedYear ?? currentYear;
    const firstYear = Math.min(currentYear, ...data.map(({ month }) => Number(month.slice(0, 4))));

    return (
        <>
            <SectionTitle title="독서 통계">
                <div className={styles.yearPicker}>
                    <button
                        type="button"
                        aria-label="이전 연도"
                        disabled={year <= firstYear}
                        onClick={() => setSelectedYear(year - 1)}
                    >
                        ‹
                    </button>
                    <span aria-live="polite">{year}년</span>
                    <button
                        type="button"
                        aria-label="다음 연도"
                        disabled={year >= currentYear}
                        onClick={() => setSelectedYear(year + 1)}
                    >
                        ›
                    </button>
                </div>
            </SectionTitle>
            <YearChart data={data} year={year} />
        </>
    );
}
