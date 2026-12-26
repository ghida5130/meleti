import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { useUserData } from "../redux/useUserData";
import { authFetch } from "@/lib/api/authFetch";
import { HttpError } from "@/types/http";

// 로그인한 사용자의 데이터를 추가(POST), 수정(PATCH), 삭제(DELETE)하는 요청
export function useSecureMutation<TData, TVariables>(
    method: "POST" | "PATCH" | "DELETE",
    url: string,
    options?: UseMutationOptions<TData, HttpError, TVariables>
) {
    const { clearUserData } = useUserData();

    return useMutation<TData, HttpError, TVariables>({
        mutationFn: async (variables) => {
            try {
                return await authFetch<TData>(url, {
                    method,
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(variables),
                });
            } catch (error) {
                if ((error as HttpError).status === 401) clearUserData();
                throw error;
            }
        },
        ...options,
    });
}
