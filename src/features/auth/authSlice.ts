import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";
import { oidcGetUser } from "../../services/oidc";

export type AuthProfile = {
  name?: string;
  email?: string;
  picture?: string;
};

export type AuthState = {
  status: "idle" | "loading" | "authenticated" | "anonymous" | "error";
  accessToken: string | null;
  profile: AuthProfile | null;
  meSyncedAt?: number;
  error?: string;
};

const initialState: AuthState = {
  status: "idle",
  accessToken: null,
  profile: null,
  meSyncedAt: 0,
};

export const hydrateFromOidcStorage = createAsyncThunk("auth/hydrate", async () => {
  const user = await oidcGetUser();
  if (!user || user.expired) return { ok: false as const };

  const name =
    (user.profile?.name as string | undefined) ??
    (user.profile?.preferred_username as string | undefined);
  const email = user.profile?.email as string | undefined;
  const picture = user.profile?.picture as string | undefined;

  return {
    ok: true as const,
    accessToken: user.access_token,
    profile: { name, email, picture },
  };
});

export const syncMe = createAsyncThunk("auth/syncMe", async (_: void, { getState }) => {
  const state = getState() as RootState;
  const token = state.auth.accessToken;
  if (!token) return { ok: false as const };

  // IMPORTANT: use direct `import.meta.env.X` access so Vite replaces it at build time.
  // Indirect access (optional chaining / casting) can prevent replacement and fall back to "/api".
  const base = import.meta.env.VITE_API_BASE_URL || "/api";

  try {
    const resp = await fetch(`${base}/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        ...(state.auth.profile?.name ? { "X-User-Name": String(state.auth.profile.name) } : {}),
        ...(state.auth.profile?.email ? { "X-User-Email": String(state.auth.profile.email) } : {}),
        ...(state.auth.profile?.picture
          ? { "X-User-Picture": String(state.auth.profile.picture) }
          : {}),
      },
    });

    if (!resp.ok) return { ok: false as const, status: resp.status as number };
    return { ok: true as const };
  } catch {
    return { ok: false as const };
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAnonymous(state) {
      state.status = "anonymous";
      state.accessToken = null;
      state.profile = null;
      state.error = undefined;
      state.meSyncedAt = 0;
    },
    setAuthError(state, action: PayloadAction<string>) {
      state.status = "error";
      state.error = action.payload;
      state.accessToken = null;
      state.profile = null;
      state.meSyncedAt = 0;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(hydrateFromOidcStorage.pending, (state) => {
        state.status = "loading";
      })
      .addCase(hydrateFromOidcStorage.fulfilled, (state, action) => {
        if (!action.payload.ok) {
          state.status = "anonymous";
          state.accessToken = null;
          state.profile = null;
          state.meSyncedAt = 0;
          return;
        }
        state.status = "authenticated";
        state.accessToken = action.payload.accessToken;
        state.profile = action.payload.profile;
        state.error = undefined;
      })
      .addCase(syncMe.fulfilled, (state, action) => {
        if (action.payload && action.payload.ok) state.meSyncedAt = Date.now();
      })
      .addCase(hydrateFromOidcStorage.rejected, (state, action) => {
        state.status = "error";
        state.error = action.error.message || "Failed to hydrate auth state";
        state.accessToken = null;
        state.profile = null;
        state.meSyncedAt = 0;
      });
  },
});

export const { setAnonymous, setAuthError } = authSlice.actions;

export const selectAuth = (s: RootState) => s.auth;
export const selectIsAuthed = (s: RootState) =>
  s.auth.status === "authenticated" && !!s.auth.accessToken;

export default authSlice.reducer;
