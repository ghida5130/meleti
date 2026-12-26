export type HttpError = { status: number; message: string };

export type UploadInput = {
    file: File;
    fileKey?: string;
    fields?: Record<string, string | Blob>;
};
