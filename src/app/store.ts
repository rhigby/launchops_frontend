import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import { checklistsApi } from "../features/checklists/checklistsApi";
import { incidentsApi } from "../features/incidents/incidentsApi";
import { teamApi } from "../features/team/teamApi";
import { messagesApi } from "../features/messages/messagesApi";
import { uploadsApi } from "../features/uploads/uploadsApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [checklistsApi.reducerPath]: checklistsApi.reducer,
    [incidentsApi.reducerPath]: incidentsApi.reducer,
    [teamApi.reducerPath]: teamApi.reducer,
    [messagesApi.reducerPath]: messagesApi.reducer,
    [uploadsApi.reducerPath]: uploadsApi.reducer,
  },
  middleware: (getDefault) =>
    getDefault().concat(
      checklistsApi.middleware,
      incidentsApi.middleware,
      teamApi.middleware,
      messagesApi.middleware,
      uploadsApi.middleware
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
