import LoginPage from "@/components/pages/login/loginPage";

export const metadata = {
    title: "Meleti - 로그인",
};

export default function Login({ searchParams }: { searchParams: { error?: string } }) {
    return <LoginPage isKakaoFailed={searchParams.error === "kakao"} />;
}
