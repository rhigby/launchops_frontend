import type { RootState } from "../../app/store";

export const selectAccessToken = (s: RootState) => s.auth.accessToken;
export const selectUserName = (s: RootState) => s.auth.profile?.name || "User";
export const selectUserEmail = (s: RootState) => s.auth.profile?.email || "";
