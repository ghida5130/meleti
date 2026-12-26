import { createSlice } from "@reduxjs/toolkit";
import { UserState } from "@/types/user";

const initialState: UserState = {
    uid: null,
    nickname: null,
    email: null,
    userImage: null,
    isDemo: false,
};

const userSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
        setUser(state, action) {
            state.uid = action.payload.uid;
            state.nickname = action.payload.nickname;
            state.email = action.payload.email;
            state.userImage = action.payload.userImage;
            state.isDemo = action.payload.isDemo;
        },
        setUserImage(state, action) {
            state.userImage = action.payload;
        },
        clearUser(state) {
            state.uid = null;
            state.nickname = null;
            state.email = null;
            state.userImage = null;
            state.isDemo = false;
        },
    },
});

export const { setUser, setUserImage, clearUser } = userSlice.actions;
export default userSlice.reducer;
