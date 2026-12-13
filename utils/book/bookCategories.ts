// 분야 바로가기와 검색 필터에 쓰는 YES24 국내도서 분야
// - id: YES24 분야 번호, sortName: 도서 정보의 분야 이름(goodsSortNm) 끝부분
export const bookCategories = [
    { id: "001001046", name: "소설", sortName: "소설/시/희곡" },
    { id: "001001047", name: "에세이", sortName: "에세이" },
    { id: "001001019", name: "인문", sortName: "인문" },
    { id: "001001025", name: "경제경영", sortName: "경제 경영" },
    { id: "001001026", name: "자기계발", sortName: "자기계발" },
    { id: "001001010", name: "역사", sortName: "역사" },
    { id: "001001002", name: "과학", sortName: "자연과학" },
    { id: "001001016", name: "어린이", sortName: "어린이" },
];

export function findBookCategory(id: string | null | undefined) {
    return bookCategories.find((category) => category.id === id);
}
