export const selectAccessToken = (s) => s.auth.accessToken;
export const selectUserName = (s) => s.auth.profile?.name || "User";
export const selectUserEmail = (s) => s.auth.profile?.email || "";
