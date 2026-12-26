export type SessionUser = {
    uid: string;
    name: string | null;
    email: string | null;
    userImage: string | null;
    isDemo: boolean;
};

export interface UserState {
    uid: string | null;
    name: string | null;
    email: string | null;
    userImage: string | null;
    isDemo: boolean;
}
