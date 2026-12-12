/**
 * YES24 출간일(yyyyMMdd)을 yyyy-MM-dd 형식으로 변환하여 반환
 *
 * @param publishDate YES24 출간일 (예: "20261015")
 * @returns 변환된 출간일 (예: "2026-10-15"), 형식이 다르면 원본 그대로 반환
 */
export function formatPublishDate(publishDate: string): string {
    if (!/^\d{8}$/.test(publishDate)) return publishDate;
    return `${publishDate.slice(0, 4)}-${publishDate.slice(4, 6)}-${publishDate.slice(6, 8)}`;
}
