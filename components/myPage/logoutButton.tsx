"use client";

// hooks & utils
import { useUserData } from "@/hooks/redux/useUserData";
import { signout } from "@/lib/firebase/auth";

export default function LogoutButton() {
    const { isDemo, clearUserData } = useUserData();

    const handleLogout = async () => {
        try {
            await signout();
            clearUserData();
            window.location.href = "/login";
        } catch (error) {
            console.error("로그아웃 실패:", error);
        }
    };

    return (
        <li>
            <button onClick={handleLogout}>{isDemo ? "둘러보기 끝내기" : "로그아웃"}</button>
        </li>
    );
}
