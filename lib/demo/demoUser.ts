import { SessionUser } from "@/types/user";

// 로그인 없이 둘러보는 방문자 (샘플 서재를 읽기만 할 수 있음)
export const DEMO_USER: SessionUser = {
    uid: "demo_user",
    nickname: "방문자",
    email: null,
    userImage: null,
    isDemo: true,
};

// 둘러보기 중에 저장이 필요한 동작을 했을 때의 안내
export const DEMO_WRITE_MESSAGE = "둘러보기에서는 저장되지 않아요. 로그인하고 내 서재를 만들어 보세요.";
