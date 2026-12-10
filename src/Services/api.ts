import axios, { type InternalAxiosRequestConfig } from "axios";
import { authStorage } from "./authStorage";
import { notifyAuthFailure, refreshAccessToken } from "./authRefresh";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const apiUrl = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: apiUrl,
});

api.interceptors.request.use(async (config) => {
  const refreshToken = authStorage.getRefresh()?.trim();

  if (authStorage.isExpired() && refreshToken) {
    try {
      const refreshed = await refreshAccessToken();
      const newToken = refreshed.data.token.accessToken;
      config.headers.Authorization = `Bearer ${newToken}`;
      return config;
    } catch (error) {
      notifyAuthFailure();
      return Promise.reject(error);
    }
  }

  const token = authStorage.getToken();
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
      !originalConfig._retry &&
      !originalConfig.url?.includes("auth/refresh-token")
    ) {
      const refreshToken = authStorage.getRefresh()?.trim();
      if (!refreshToken) {
        notifyAuthFailure();
        return Promise.reject(error);
      }

      originalConfig._retry = true;
      try {
        const refreshed = await refreshAccessToken();
        const newToken = refreshed.data.token.accessToken;
        originalConfig.headers.Authorization = `Bearer ${newToken}`;
        return api(originalConfig);
      } catch (refreshError) {
        notifyAuthFailure();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
