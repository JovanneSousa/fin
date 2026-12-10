import type { LoginResponse } from "../Store/reducers/auth";
import type { ResponsePayload } from "../Store/reducers/transactions";

const CORRUPTED_TOKEN = "[object Object]";

export const authStorage = {
  save(token: ResponsePayload<LoginResponse>["data"]["token"]) {
    localStorage.setItem("refreshToken", token.refreshToken);
    this.saveToken(token.accessToken);
    localStorage.setItem("claims", JSON.stringify(token.userToken));
    localStorage.setItem("user", token.userToken.name);
    localStorage.setItem("userId", token.userToken.id);
    localStorage.setItem(
      "expiresIn",
      (Date.now() + token.expiresIn * 1000).toString(),
    );
  },

  saveToken(token: string) {
    localStorage.setItem("token", token);
  },

  getToken(): string | null {
    const token = localStorage.getItem("token");
    if (!token || token === CORRUPTED_TOKEN) return null;
    return token;
  },

  clearRefresh() {
    localStorage.removeItem("refreshToken");
  },

  clear() {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("claims");
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("expiresIn");
  },

  isExpired() {
    const expiresIn = Number(localStorage.getItem("expiresIn"));
    return !expiresIn || Date.now() >= expiresIn;
  },

  getUser() {
    const name = localStorage.getItem("user");
    const id = localStorage.getItem("userId");
    return name && id ? { id, name } : null;
  },

  getRefresh() {
    return localStorage.getItem("refreshToken");
  },

  hydrate() {
    const user = localStorage.getItem("user");
    const userId = localStorage.getItem("userId");
    const token = this.getToken();
    const refreshToken = this.getRefresh()?.trim();

    if (!user || !userId) {
      this.clear();
      return {
        isAuthenticated: false,
        user: null,
      };
    }

    if (!this.isExpired() && token) {
      return {
        isAuthenticated: true,
        user: {
          id: userId,
          name: user,
        },
      };
    }

    if (refreshToken) {
      if (!token) {
        localStorage.removeItem("token");
        localStorage.setItem("expiresIn", "0");
      }
      return {
        isAuthenticated: true,
        user: {
          id: userId,
          name: user,
        },
      };
    }

    this.clear();
    return {
      isAuthenticated: false,
      user: null,
    };
  },
};
