import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
export const incidentsApi = createApi({
    reducerPath: "incidentsApi",
    baseQuery: fetchBaseQuery({
        baseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
        prepareHeaders: (headers, { getState }) => {
            const token = getState().auth.accessToken;
            if (token)
                headers.set("Authorization", `Bearer ${token}`);
            return headers;
        },
    }),
    tagTypes: ["Incident"],
    endpoints: (builder) => ({
        getIncidents: builder.query({
            query: () => "/incidents",
            providesTags: (res) => res
                ? [
                    { type: "Incident", id: "LIST" },
                    ...res.map((i) => ({ type: "Incident", id: i.id })),
                ]
                : [{ type: "Incident", id: "LIST" }],
        }),
        createIncident: builder.mutation({
            query: (body) => ({
                url: "/incidents",
                method: "POST",
                body,
            }),
            invalidatesTags: [{ type: "Incident", id: "LIST" }],
        }),
        addIncidentUpdate: builder.mutation({
            query: ({ incidentId, ...body }) => ({
                url: `/incidents/${incidentId}/updates`,
                method: "POST",
                body,
            }),
            // causes the incident list (and modal data) to refresh
            invalidatesTags: (_res, _err, arg) => [
                { type: "Incident", id: arg.incidentId },
                { type: "Incident", id: "LIST" },
            ],
        }),
        updateIncidentStatus: builder.mutation({
            query: ({ incidentId, status }) => ({
                url: `/incidents/${incidentId}/status`,
                method: "PATCH",
                body: { status },
            }),
            invalidatesTags: (_res, _err, arg) => [
                { type: "Incident", id: arg.incidentId },
                { type: "Incident", id: "LIST" },
            ],
        }),
        deleteIncident: builder.mutation({
            query: ({ incidentId }) => ({
                url: `/incidents/${incidentId}`,
                method: "DELETE",
            }),
            invalidatesTags: [{ type: "Incident", id: "LIST" }],
        }),
    }),
});
export const { useGetIncidentsQuery, useCreateIncidentMutation, useAddIncidentUpdateMutation, useUpdateIncidentStatusMutation, useDeleteIncidentMutation, } = incidentsApi;
