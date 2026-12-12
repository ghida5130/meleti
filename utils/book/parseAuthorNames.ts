/**
 * YES24 저자 표기에서 역할 표기를 제외한 저자 이름 목록을 반환
 *
 * @param author YES24 저자 표기 (예: "무라카미 하루키 저/홍은주 역", "조아란,권희,이정윤 저", "하츠키 쿄 글,그림")
 * @returns 첫 번째 역할(저자)에 해당하는 이름 목록 (예: ["무라카미 하루키"], ["조아란", "권희", "이정윤"], ["하츠키 쿄"])
 */
export function parseAuthorNames(author: string): string[] {
    const role = "(저|공저|등저|원저|편|편저|편역|역|공역|글|그림|글그림|엮음)";
    const [firstGroup] = author.split("/");
    // 이름 뒤의 역할 표기 제거 ("글,그림"처럼 쉼표로 이어진 역할 포함)
    const names = firstGroup.trim().replace(new RegExp(`\\s+${role}(,${role})*$`), "");

    return names
        .split(",")
        .map((name) => name.trim())
        .filter(Boolean);
}
