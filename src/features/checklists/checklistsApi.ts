import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../../app/store";
import type { Checklist } from "../../types";

export const checklistsApi = createApi({
  reducerPath: "checklistsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Checklist"],
  endpoints: (builder) => ({
    getChecklists: builder.query<Checklist[], void>({
      query: () => "/checklists",
      providesTags: ["Checklist"],
    }),
    getChecklist: builder.query<Checklist, string>({
      query: (id) => `/checklists/${id}`,
      providesTags: ["Checklist"],
    }),
    createChecklist: builder.mutation<Checklist, { title: string }>({
      query: ({ title }) => ({
        url: "/checklists",
        method: "POST",
        body: { title },
      }),
      invalidatesTags: ["Checklist"],
    }),
    addChecklistStep: builder.mutation<any, { checklistId: string; label: string; imageId?: string | null }>({
      query: ({ checklistId, label, imageId }) => ({
        url: `/checklists/${checklistId}/steps`,
        method: "POST",
        body: { label, imageId },
      }),
      invalidatesTags: ["Checklist"],
    }),
    toggleStep: builder.mutation<any, { checklistId: string; stepId: string }>({
      query: ({ checklistId, stepId }) => ({
        url: `/checklists/${checklistId}/steps/${stepId}/toggle`,
        method: "POST",
      }),
      invalidatesTags: ["Checklist"],
    }),
    deleteChecklist: builder.mutation<{ ok: true }, { checklistId: string }>({
      query: ({ checklistId }) => ({
        url: `/checklists/${checklistId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Checklist"],
    }),
    deleteStep: builder.mutation<{ ok: true }, { checklistId: string; stepId: string }>({
      query: ({ checklistId, stepId }) => ({
        url: `/checklists/${checklistId}/steps/${stepId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Checklist"],
    }),
  }),
});

export const {
  useGetChecklistsQuery,
  useGetChecklistQuery,
  useCreateChecklistMutation,
  useAddChecklistStepMutation,
  useToggleStepMutation,
  useDeleteChecklistMutation,
  useDeleteStepMutation,
} = checklistsApi;
