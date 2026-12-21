import axios, { type InternalAxiosRequestConfig } from "axios";
import {
  getValidAccessToken,
  loginRedirect,
  renewOidcTokenSingleFlight,
  userManager,
} from "./oidcClient";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const apiUrl = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: apiUrl,
});

api.interceptors.request.use(async (config: RetryableRequestConfig) => {
  if (config._retry && config.headers.Authorization) {
    return config;
  }

  const token = await getValidAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalConfig = error.config as RetryableRequestConfig | undefined;

    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      originalConfig &&
      !originalConfig._retry
    ) {
      originalConfig._retry = true;

      const renewed = await renewOidcTokenSingleFlight();
      if (renewed?.access_token) {
        originalConfig.headers.Authorization = `Bearer ${renewed.access_token}`;
        return api(originalConfig);
      }

      await userManager.removeUser().catch(() => undefined);

      if (typeof window !== "undefined") {
        void loginRedirect(`${window.location.pathname}${window.location.search}`);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
