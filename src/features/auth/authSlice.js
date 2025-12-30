import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { oidcGetUser } from "../../services/oidc";
const initialState = {
    status: "idle",
    accessToken: null,
    profile: null,
    meSyncedAt: 0,
};
export const hydrateFromOidcStorage = createAsyncThunk("auth/hydrate", async () => {
    const user = await oidcGetUser();
    if (!user || user.expired)
        return { ok: false };
    const name = user.profile?.name ??
        user.profile?.preferred_username;
    const email = user.profile?.email;
    const picture = user.profile?.picture;
    return {
        ok: true,
        accessToken: user.access_token,
        profile: { name, email, picture },
    };
});
export const syncMe = createAsyncThunk("auth/syncMe", async (_, { getState }) => {
    const state = getState();
    const token = state.auth.accessToken;
    if (!token)
        return { ok: false };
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
        if (!resp.ok)
            return { ok: false, status: resp.status };
        return { ok: true };
    }
    catch {
        return { ok: false };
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
        setAuthError(state, action) {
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
            if (action.payload && action.payload.ok)
                state.meSyncedAt = Date.now();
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
export const selectAuth = (s) => s.auth;
export const selectIsAuthed = (s) => s.auth.status === "authenticated" && !!s.auth.accessToken;
export default authSlice.reducer;
