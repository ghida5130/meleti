export const NICKNAME_MIN_LENGTH = 2;
export const NICKNAME_MAX_LENGTH = 20;
export const NICKNAME_RULE_MESSAGE = `닉네임은 한글, 영문, 숫자로 시작하는 ${NICKNAME_MIN_LENGTH}~${NICKNAME_MAX_LENGTH}자로 입력해 주세요 (띄어쓰기와 . _ - 사용 가능)`;

// 자동 닉네임에 쓰는 최대 쪽수
const MAX_PAGE = 999;

export const nicknameModifiers = [
    "밑줄 긋는", "책갈피 끼운", "모서리 접는", "밤새 읽는", "느리게 읽는", "소리 내 읽는", "첫 장 펼친", "표지에 반한",
    "서점에 숨은", "도서관에 사는", "책탑 쌓는", "문장 줍는", "여백에 적는", "결말을 아는", "반전에 놀란", "목차부터 보는",
    "시집을 품은", "소설에 빠진", "각주까지 읽는", "헌책을 모으는", "책 냄새 맡는", "다시 읽는", "이불 속에서 읽는", "햇살에 읽는",
    "비 오면 읽는", "커피 쏟은", "졸다가 깬", "책장 정리하는", "띠지를 모으는", "새 책을 뜯는", "한 줄에 멈춘", "마침표 찍는",
    "쉼표에서 쉬는", "제목만 외운", "서문을 건너뛴", "책을 빌려준", "문장에 울컥한", "다음 장 넘기는", "창가에서 읽는", "오늘도 펼친",
];

export const nicknameNouns = [
    "고래", "여우", "수달", "올빼미", "고양이", "너구리", "펭귄", "거북이", "다람쥐", "고슴도치",
    "판다", "토끼", "부엉이", "물개", "해달", "참새", "두더지", "사슴", "오리", "나무늘보",
    "선인장", "민들레", "도토리", "버섯", "조약돌", "구름", "달빛", "등대", "연필", "찻잔",
    "우산", "나침반", "잉크", "안경", "담요", "종이배", "편지", "모닥불", "별똥별", "파도",
];

function pickRandom(words: string[]): string {
    return words[Math.floor(Math.random() * words.length)];
}

// 자동 닉네임 생성 - 책의 한 쪽을 가리키는 것처럼 표현 (예: "밑줄 긋는 고래 p.128")
export function generateNickname(): string {
    const page = Math.floor(Math.random() * MAX_PAGE) + 1;
    return `${pickRandom(nicknameModifiers)} ${pickRandom(nicknameNouns)} p.${page}`;
}

// 앞뒤 공백을 지우고 이어진 공백은 하나로 줄임
export function normalizeNickname(nickname: string): string {
    return nickname.normalize("NFC").trim().replace(/\s+/g, " ");
}

export function isValidNickname(nickname: string): boolean {
    return (
        nickname.length >= NICKNAME_MIN_LENGTH &&
        nickname.length <= NICKNAME_MAX_LENGTH &&
        /^[가-힣a-zA-Z0-9][가-힣a-zA-Z0-9 ._-]*$/.test(nickname)
    );
}

// 중복 검사용 값 - 띄어쓰기와 대소문자만 다른 닉네임은 같은 닉네임으로 취급
export function toNicknameKey(nickname: string): string {
    return nickname.replace(/ /g, "").toLowerCase();
}
