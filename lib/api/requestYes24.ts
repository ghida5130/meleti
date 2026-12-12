import axios from "axios";
import { Yes24GoodsInfo } from "@/types/yes24";

// YES24 Open API를 호출하고 도서 목록(data.items)을 반환
// - 결과가 없으면 YES24가 404를 응답하므로 빈 배열로 처리
export async function requestYes24(path: string, params: Record<string, string | number>): Promise<Yes24GoodsInfo[]> {
    const apiKey = process.env.YES24_API_KEY;
    if (!apiKey?.trim()) {
        throw new Error("YES24_API_KEY is not configured.");
    }

    const response = await axios.get(`https://apis.yes24.com${path}`, {
        params,
        headers: { "X-Api-Key": apiKey },
        validateStatus: (status) => status === 200 || status === 404,
    });

    if (response.status === 404) return [];

    const items = response.data?.data?.items;
    if (!Array.isArray(items)) {
        throw new Error(`YES24 ${path} response has no items array.`);
    }

    return items;
}
