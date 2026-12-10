import apiAuth from "./apiAuth";
import { authStorage } from "./authStorage";
import { systemName } from "./systemName";
import type { LoginResponse } from "../Store/reducers/auth";
import type { ResponsePayload } from "../Store/reducers/transactions";

export type AuthToken = LoginResponse["token"];

interface AuthSessionCallbacks {
  onRefreshSuccess?: (token: AuthToken) => void;
  onAuthFailure?: () => void;
}

let callbacks: AuthSessionCallbacks = {};
let activeRefreshPromise: Promise<ResponsePayload<LoginResponse>> | null = null;

export const configureAuthSessionCallbacks = (
  nextCallbacks: AuthSessionCallbacks,
) => {
  callbacks = nextCallbacks;
};

export const notifyAuthFailure = () => {
  authStorage.clear();
  callbacks.onAuthFailure?.();
};

export const refreshAccessToken = async (override?: {
  refreshToken?: string;
  system?: string;
}): Promise<ResponsePayload<LoginResponse>> => {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  const refreshToken = override?.refreshToken ?? authStorage.getRefresh();
  const system = override?.system ?? systemName;

  if (!refreshToken?.trim()) {
    return Promise.reject(new Error("Refresh token ausente"));
  }

  activeRefreshPromise = apiAuth
    .post<ResponsePayload<LoginResponse>>("api/auth/refresh-token", {
      refreshToken,
      system,
    })
    .then((response) => {
      const token = response.data?.data?.token;
      if (!token?.accessToken || !token?.refreshToken) {
        throw new Error("Resposta inválida de refresh token");
      }

      authStorage.save(token);
      callbacks.onRefreshSuccess?.(token);
      return response.data;
    })
    .finally(() => {
      activeRefreshPromise = null;
    });

  return activeRefreshPromise;
};
