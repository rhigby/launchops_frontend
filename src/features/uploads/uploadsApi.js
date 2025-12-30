// src/features/uploads/uploadsApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
export const uploadsApi = createApi({
    reducerPath: "uploadsApi",
    baseQuery: fetchBaseQuery({
        baseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
        prepareHeaders: (headers, { getState }) => {
            const token = getState().auth.accessToken;
            if (token)
                headers.set("Authorization", `Bearer ${token}`);
            return headers;
        },
    }),
    endpoints: (builder) => ({
        uploadFile: builder.mutation({
            query: (file) => {
                const fd = new FormData();
                fd.append("file", file);
                return {
                    url: "/uploads",
                    method: "POST",
                    body: fd,
                };
            },
        }),
    }),
});
export const { useUploadFileMutation } = uploadsApi;
