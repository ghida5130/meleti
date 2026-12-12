// 책장 구성 제한 (서버 검증과 화면에서 함께 사용)

// 사용자가 가질 수 있는 책장 개수
export const BOOKSHELF_COUNT = 3;

// 책장 하나의 최대 단 수
export const MAX_SHELF_COUNT = 3;

// 한 단에 꽂을 수 있는 최대 권수
export const MAX_BOOKS_PER_SHELF = 20;

// 한 단의 안쪽 폭 범위 (단위: mm)
// - 꽂힌 책의 두께 합에 맞춰 최소 폭에서 최대 폭까지 늘어나며, 두께 합이 최대 폭을 넘을 수 없음
export const MIN_SHELF_INNER_WIDTH = 250;
export const MAX_SHELF_INNER_WIDTH = 450;

// 책장 재질 개수 (0: 나무, 1: 흰색, 2: 투명)
export const BOOKSHELF_MATERIAL_COUNT = 3;
