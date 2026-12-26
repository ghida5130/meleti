import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearUser, setUser, setUserImage } from "@/store/user/userSlice";
import { SessionUser } from "@/types/user";

// - 사용자 화면 정보만 Redux에 보관
export const useUserData = () => {
    const dispatch = useAppDispatch();
    const nickname = useAppSelector((state) => state.user.nickname);
    const userEmail = useAppSelector((state) => state.user.email);
    const userImage = useAppSelector((state) => state.user.userImage);
    const uid = useAppSelector((state) => state.user.uid);
    const isDemo = useAppSelector((state) => state.user.isDemo);
    const isLogin = !!uid;

    const setUserData = (data: SessionUser) => dispatch(setUser(data));
    const updateUserImage = (url: string) => dispatch(setUserImage(url));
    const clearUserData = () => {
        dispatch(clearUser());
    };
    return {
        nickname,
        userEmail,
        userImage,
        uid,
        isDemo,
        isLogin,
        setUserData,
        updateUserImage,
        clearUserData,
    };
};
