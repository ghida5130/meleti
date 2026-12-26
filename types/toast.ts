export type ToastDataType = {
    message: string;
    type?: "success" | "error" | "info";
};

export type ToastState = {
    message: string;
    type?: "success" | "error" | "info";
    visible: boolean;
};
