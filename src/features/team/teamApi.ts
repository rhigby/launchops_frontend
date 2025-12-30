import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../../app/store";

export type OnlineUser = {
  userSub: string;
  handle: string;
  label: string;
  lastSeen: string;
};

export type TeamMessage = {
  id: string;
  userSub: string;
  by: string;
  handle: string;
  body: string;
  imageId?: string | null;
  createdAt: string;
  mentions: string[];
};


export type MessagesPage = {
  items: TeamMessage[];
  hasMore: boolean;
  next: null | { before: string; beforeId: string };
};

export const teamApi = createApi({
  reducerPath: "teamApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) headers.set("Authorization", `Bearer ${token}`);
      headers.set("Accept", "application/json");
      return headers;
    }
  }),
  tagTypes: ["TeamMessage","Presence"],
  endpoints: (builder) => ({
    getMessages: builder.query<TeamMessage[], void>({
      query: () => "/messages",
      providesTags: ["TeamMessage"]
    }),
    getMessagesPage: builder.query<MessagesPage, { limit?: number; before?: string; beforeId?: string } | void>({
      query: (args) => {
        const limit = args?.limit ?? 30;
        const p = new URLSearchParams();
        p.set("limit", String(limit));
        if (args?.before) p.set("before", args.before);
        if (args?.beforeId) p.set("beforeId", args.beforeId);
        const qs = p.toString();
        return `/messages${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["TeamMessage"]
    }),
    sendMessage: builder.mutation<TeamMessage, { body: string;
  imageId?: string | null; page?: string }>({
      query: ({ body, page, imageId }) => ({
        url: "/messages",
        method: "POST",
        body: { body, page, imageId }
      }),
      invalidatesTags: ["TeamMessage"]
    }),
    pingPresence: builder.mutation<{ ok: true }, { page?: string }>({
      query: ({ page }) => ({
        url: "/presence/ping",
        method: "POST",
        body: { page }
      }),
      invalidatesTags: ["Presence"]
    }),
    getOnlineUsers: builder.query<OnlineUser[], void>({
      query: () => "/presence/online",
      providesTags: ["Presence"]
    })
  })
});

export const {
  useGetMessagesQuery,
  useLazyGetMessagesPageQuery,
  useSendMessageMutation,
  usePingPresenceMutation,
  useGetOnlineUsersQuery
} = teamApi;
