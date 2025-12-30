import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../../app/store";
import type { Incident } from "../../types";

export type IncidentStatus = "open" | "investigating" | "mitigated" | "resolved";

export const incidentsApi = createApi({
  reducerPath: "incidentsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Incident"],
  endpoints: (builder) => ({
    getIncidents: builder.query<Incident[], void>({
      query: () => "/incidents",
      providesTags: (res) =>
        res
          ? [
              { type: "Incident", id: "LIST" },
              ...res.map((i) => ({ type: "Incident" as const, id: (i as any).id })),
            ]
          : [{ type: "Incident", id: "LIST" }],
    }),

    createIncident: builder.mutation<
      Incident,
      { title: string; severity: number; imageId?: string }
    >({
      query: (body) => ({
        url: "/incidents",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Incident", id: "LIST" }],
    }),

    addIncidentUpdate: builder.mutation<
      { ok: true },
      { incidentId: string; note: string; imageId?: string }
    >({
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

    updateIncidentStatus: builder.mutation<
      { ok: true },
      { incidentId: string; status: IncidentStatus }
    >({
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

    deleteIncident: builder.mutation<{ ok: true }, { incidentId: string }>({
      query: ({ incidentId }) => ({
        url: `/incidents/${incidentId}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Incident", id: "LIST" }],
    }),
  }),
});

export const {
  useGetIncidentsQuery,
  useCreateIncidentMutation,
  useAddIncidentUpdateMutation,
  useUpdateIncidentStatusMutation,
  useDeleteIncidentMutation,
} = incidentsApi;
