import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
export const teamApi = createApi({
    reducerPath: "teamApi",
    baseQuery: fetchBaseQuery({
        baseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
        prepareHeaders: (headers, { getState }) => {
            const token = getState().auth.accessToken;
            if (token)
                headers.set("Authorization", `Bearer ${token}`);
            headers.set("Accept", "application/json");
            return headers;
        }
    }),
    tagTypes: ["TeamMessage", "Presence"],
    endpoints: (builder) => ({
        getMessages: builder.query({
            query: () => "/messages",
            providesTags: ["TeamMessage"]
        }),
        getMessagesPage: builder.query({
            query: (args) => {
                const limit = args?.limit ?? 30;
                const p = new URLSearchParams();
                p.set("limit", String(limit));
                if (args?.before)
                    p.set("before", args.before);
                if (args?.beforeId)
                    p.set("beforeId", args.beforeId);
                const qs = p.toString();
                return `/messages${qs ? `?${qs}` : ""}`;
            },
            providesTags: ["TeamMessage"]
        }),
        sendMessage: builder.mutation({
            query: ({ body, page, imageId }) => ({
                url: "/messages",
                method: "POST",
                body: { body, page, imageId }
            }),
            invalidatesTags: ["TeamMessage"]
        }),
        pingPresence: builder.mutation({
            query: ({ page }) => ({
                url: "/presence/ping",
                method: "POST",
                body: { page }
            }),
            invalidatesTags: ["Presence"]
        }),
        getOnlineUsers: builder.query({
            query: () => "/presence/online",
            providesTags: ["Presence"]
        })
    })
});
export const { useGetMessagesQuery, useLazyGetMessagesPageQuery, useSendMessageMutation, usePingPresenceMutation, useGetOnlineUsersQuery } = teamApi;
