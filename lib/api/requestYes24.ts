import axios from "axios";
import { Yes24GoodsInfo } from "@/types/yes24";

const RETRY_COUNT = 3;
const RETRY_DELAY_MS = 1000;

// YES24 Open API를 호출하고 도서 목록(data.items)을 반환
// - 결과가 없으면 YES24가 404를 응답하므로 빈 배열로 처리
// - 초당 호출 제한(429)에 걸리면 잠시 기다렸다가 다시 요청
export async function requestYes24(path: string, params: Record<string, string | number>): Promise<Yes24GoodsInfo[]> {
    const apiKey = process.env.YES24_API_KEY;
    if (!apiKey?.trim()) {
        throw new Error("YES24_API_KEY is not configured.");
    }

    for (let attempt = 0; attempt <= RETRY_COUNT; attempt++) {
        const response = await axios.get(`https://apis.yes24.com${path}`, {
            params,
            headers: { "X-Api-Key": apiKey },
            validateStatus: (status) => status === 200 || status === 404 || status === 429,
        });

        if (response.status === 404) return [];
        if (response.status === 429) {
            await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
            continue;
        }

        const items = response.data?.data?.items;
        if (!Array.isArray(items)) {
            throw new Error(`YES24 ${path} response has no items array.`);
        }

        return items;
    }

    throw new Error(`YES24 ${path} 호출 제한이 풀리지 않았습니다.`);
}
