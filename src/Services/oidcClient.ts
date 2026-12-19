import {
  User,
  UserManager,
  WebStorageStateStore,
  type UserManagerSettings,
} from "oidc-client-ts";

const getOrigin = () =>
  typeof window !== "undefined" ? window.location.origin : "http://localhost:5173";

const authority =
  import.meta.env.VITE_OIDC_AUTHORITY || "https://localhost:7146";
const clientId = import.meta.env.VITE_OIDC_CLIENT_ID || "fin-web";
const redirectUri =
  import.meta.env.VITE_OIDC_REDIRECT_URI || `${getOrigin()}/auth/callback`;
const postLogoutRedirectUri =
  import.meta.env.VITE_OIDC_POST_LOGOUT_REDIRECT_URI ||
  `${getOrigin()}/auth/logout-callback`;
const scope =
  import.meta.env.VITE_OIDC_SCOPE ||
  "openid profile email offline_access fin.api";

const settings: UserManagerSettings = {
  authority,
  client_id: clientId,
  redirect_uri: redirectUri,
  post_logout_redirect_uri: postLogoutRedirectUri,
  response_type: "code",
  scope,
  userStore:
    typeof window !== "undefined"
      ? new WebStorageStateStore({ store: window.sessionStorage })
      : undefined,
  automaticSilentRenew: true,
  loadUserInfo: false,
  revokeTokensOnSignout: true,
};

export const userManager = new UserManager(settings);

export interface OidcRedirectState {
  returnTo?: string;
}

let activeSilentRenewPromise: Promise<User | null> | null = null;
let redirectInFlight = false;

export const getOidcUser = async (): Promise<User | null> => {
  try {
    return await userManager.getUser();
  } catch {
    return null;
  }
};

export const renewOidcTokenSingleFlight = async (): Promise<User | null> => {
  if (activeSilentRenewPromise) {
    return activeSilentRenewPromise;
  }

  activeSilentRenewPromise = userManager
    .signinSilent()
    .catch(() => null)
    .finally(() => {
      activeSilentRenewPromise = null;
    });

  return activeSilentRenewPromise;
};

export const getValidAccessToken = async (): Promise<string | null> => {
  const currentUser = await getOidcUser();
  if (!currentUser) return null;

  if (!currentUser.expired && currentUser.access_token) {
    return currentUser.access_token;
  }

  const renewed = await renewOidcTokenSingleFlight();
  return renewed?.access_token ?? null;
};

export const loginRedirect = async (returnTo?: string): Promise<void> => {
  if (redirectInFlight) return;
  redirectInFlight = true;

  try {
    const safeReturnTo =
      returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//")
        ? returnTo
        : "/dashboard";

    await userManager.signinRedirect({
      state: { returnTo: safeReturnTo } satisfies OidcRedirectState,
    });
  } catch (error) {
    redirectInFlight = false;
    throw error;
  }
};

export const handleLoginCallback = async (): Promise<{
  user: User;
  returnTo: string;
}> => {
  const user = await userManager.signinRedirectCallback();
  const state = user.state as OidcRedirectState | undefined;
  const returnTo =
    state?.returnTo &&
    state.returnTo.startsWith("/") &&
    !state.returnTo.startsWith("//")
      ? state.returnTo
      : "/dashboard";

  return { user, returnTo };
};

export const logoutRedirect = async (): Promise<void> => {
  const currentUser = await getOidcUser();
  try {
    await userManager.signoutRedirect({
      id_token_hint: currentUser?.id_token,
      post_logout_redirect_uri: postLogoutRedirectUri,
    });
  } catch {
    await userManager.removeUser();
    if (typeof window !== "undefined") {
      window.location.replace("/auth/logout-callback");
    }
  }
};
