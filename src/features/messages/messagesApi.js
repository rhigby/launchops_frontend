// src/features/messages/messagesApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
export const messagesApi = createApi({
    reducerPath: "messagesApi",
    baseQuery: fetchBaseQuery({
        baseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
        prepareHeaders: (headers, { getState }) => {
            const token = getState().auth.accessToken;
            if (token)
                headers.set("Authorization", `Bearer ${token}`);
            return headers;
        },
    }),
    tagTypes: ["TeamMessages", "Presence"],
    endpoints: (builder) => ({
        // Shared team feed (supports "lazy load" via before cursor)
        getTeamMessages: builder.query({
            query: (arg) => {
                const limit = arg && typeof arg === "object" && "limit" in arg && arg.limit
                    ? arg.limit
                    : 50;
                const before = arg && typeof arg === "object" && "before" in arg ? arg.before : undefined;
                const params = new URLSearchParams();
                params.set("limit", String(limit));
                if (before)
                    params.set("before", before);
                const qs = params.toString();
                return qs ? `/messages?${qs}` : "/messages";
            },
            providesTags: ["TeamMessages"],
        }),
        postTeamMessage: builder.mutation({
            query: ({ body, page, imageId }) => ({
                url: "/messages",
                method: "POST",
                body: { body, page, imageId },
            }),
            invalidatesTags: ["TeamMessages"],
        }),
        // Presence: read-only list (NO ping — avoids overwriting display names)
        getOnlineUsers: builder.query({
            query: () => "/presence/online",
            providesTags: ["Presence"],
        }),
    }),
});
export const { useGetTeamMessagesQuery, usePostTeamMessageMutation, useGetOnlineUsersQuery, } = messagesApi;
