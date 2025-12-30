import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
export const checklistsApi = createApi({
    reducerPath: "checklistsApi",
    baseQuery: fetchBaseQuery({
        baseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
        prepareHeaders: (headers, { getState }) => {
            const token = getState().auth.accessToken;
            if (token)
                headers.set("Authorization", `Bearer ${token}`);
            return headers;
        },
    }),
    tagTypes: ["Checklist"],
    endpoints: (builder) => ({
        getChecklists: builder.query({
            query: () => "/checklists",
            providesTags: ["Checklist"],
        }),
        getChecklist: builder.query({
            query: (id) => `/checklists/${id}`,
            providesTags: ["Checklist"],
        }),
        createChecklist: builder.mutation({
            query: ({ title }) => ({
                url: "/checklists",
                method: "POST",
                body: { title },
            }),
            invalidatesTags: ["Checklist"],
        }),
        addChecklistStep: builder.mutation({
            query: ({ checklistId, label, imageId }) => ({
                url: `/checklists/${checklistId}/steps`,
                method: "POST",
                body: { label, imageId },
            }),
            invalidatesTags: ["Checklist"],
        }),
        toggleStep: builder.mutation({
            query: ({ checklistId, stepId }) => ({
                url: `/checklists/${checklistId}/steps/${stepId}/toggle`,
                method: "POST",
            }),
            invalidatesTags: ["Checklist"],
        }),
        deleteChecklist: builder.mutation({
            query: ({ checklistId }) => ({
                url: `/checklists/${checklistId}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Checklist"],
        }),
        deleteStep: builder.mutation({
            query: ({ checklistId, stepId }) => ({
                url: `/checklists/${checklistId}/steps/${stepId}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Checklist"],
        }),
    }),
});
export const { useGetChecklistsQuery, useGetChecklistQuery, useCreateChecklistMutation, useAddChecklistStepMutation, useToggleStepMutation, useDeleteChecklistMutation, useDeleteStepMutation, } = checklistsApi;
