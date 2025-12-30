import { UserManager, WebStorageStateStore, Log, type User } from "oidc-client-ts";

// Auth0 domain MUST end with a trailing slash for oidc-client-ts
const authority = (import.meta.env.VITE_OIDC_AUTHORITY || "").replace(/\/?$/, "/");
const client_id = import.meta.env.VITE_OIDC_CLIENT_ID || "";
const redirect_uri = import.meta.env.VITE_OIDC_REDIRECT_URI || "";
const post_logout_redirect_uri = import.meta.env.VITE_OIDC_POST_LOGOUT_REDIRECT_URI || "";
const scope = import.meta.env.VITE_OIDC_SCOPE || "openid profile email";
const audience = import.meta.env.VITE_OIDC_AUDIENCE || "";

if (import.meta.env.DEV) {
  Log.setLogger(console);
  Log.setLevel(Log.INFO);
}

export const userManager = new UserManager({
  authority,
  client_id,
  redirect_uri,
  post_logout_redirect_uri,
  response_type: "code",
  scope,
  automaticSilentRenew: false,
  userStore: new WebStorageStateStore({ store: window.sessionStorage }),
  ...(audience
    ? { extraQueryParams: { audience } }
    : {}),
});

export async function oidcSignInRedirect(): Promise<void> {
  await userManager.signinRedirect();
}

export async function oidcHandleSignInCallback(): Promise<User> {
  return await userManager.signinRedirectCallback();
}

export async function oidcSignOutRedirect(): Promise<void> {
  await userManager.signoutRedirect();
}

export async function oidcHandleSignOutCallback(): Promise<void> {
  await userManager.signoutRedirectCallback();
}

export async function oidcGetUser(): Promise<User | null> {
  return await userManager.getUser();
}
