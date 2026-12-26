// YES24 상품번호로 만든 책등 이미지 URL
export function getSpineImageUrl(itemId: string): string {
    return `https://image.yes24.com/goods/${itemId}/SIDE/XL`;
}

/**
 * 책등 이미지를 불러와 가로/세로 비율을 반환
 *
 * @param sideCover YES24 책등 이미지 URL
 * @returns 책등 이미지의 가로/세로 비율, 책등 이미지가 없으면 null
 */
export function loadSpineRatio(sideCover: string): Promise<number | null> {
    return new Promise((resolve) => {
        const image = new Image();
        image.onload = () => {
            // YES24는 책등 이미지가 없으면 표지 비율의 대체 이미지를 내려주므로
            // 세로로 긴 이미지만 책등 이미지로 판단
            const isSpineImage = image.naturalWidth * 2 < image.naturalHeight;
            resolve(isSpineImage ? image.naturalWidth / image.naturalHeight : null);
        };
        image.onerror = () => resolve(null);
        image.src = sideCover;
    });
}

// 요청으로 받은 책등 비율 검사 (책등은 세로가 가로의 두 배보다 긴 이미지만 해당)
export function isSpineRatio(value: unknown): value is number | null {
    return value === null || (typeof value === "number" && value > 0 && value < 0.5);
}

/**
 * 책 세로 길이와 책등 이미지 비율로 두께를 추정하여 반환
 * - YES24 두께 값은 실제보다 크게 들어오는 경우가 많아 사용하지 않음
 * - 얇은 책은 1mm 차이로도 책등 이미지가 늘어나 보이므로 반올림하지 않음 (화면에 표시할 때 반올림)
 *
 * @param height 책 세로 길이 (단위: mm)
 * @param spineRatio 책등 이미지의 가로/세로 비율
 * @returns 추정 두께 (단위: mm), 추정할 수 없으면 null
 */
export function estimateThickness(height: number | null, spineRatio: number | null | undefined): number | null {
    if (height === null || !spineRatio) return null;
    return height * spineRatio;
}

// 한 쪽의 두께 (단위: mm) - 책등 이미지로 두께를 잰 71권의 중앙값
// - 종이와 표지가 책마다 달라 실제와 몇 mm 차이 날 수 있음
const THICKNESS_PER_PAGE = 0.053;

/**
 * 책등 이미지가 없는 책의 두께를 쪽수로 추정하여 반환
 *
 * @param pages 전체 쪽수
 * @returns 추정 두께 (단위: mm), 쪽수를 모르면 null
 */
export function estimateThicknessByPages(pages: number | null): number | null {
    return pages ? pages * THICKNESS_PER_PAGE : null;
}
