export type SessionUser = {
    uid: string;
    nickname: string | null;
    email: string | null;
    userImage: string | null;
    isDemo: boolean;
};

export interface UserState {
    uid: string | null;
    nickname: string | null;
    email: string | null;
    userImage: string | null;
    isDemo: boolean;
}
