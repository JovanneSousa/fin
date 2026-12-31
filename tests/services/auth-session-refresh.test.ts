import { afterEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { User } from "oidc-client-ts";
import { server } from "../mocks/server";
import { API_URL, createMockToken } from "../mocks/fixtures";
import { authStorage } from "../../src/Services/authStorage";
import { refreshAccessToken } from "../../src/Services/authRefresh";
import * as oidcClient from "../../src/Services/oidcClient";
import api from "../../src/Services/api";

const createFakeOidcUser = (accessToken: string, expired = false): User =>
  ({
    access_token: accessToken,
    id_token: "fake-id-token",
    refresh_token: "fake-refresh-token",
    token_type: "Bearer",
    scope: "openid profile email offline_access fin.api",
    profile: { sub: "user-1", name: "Jovanne", email: "jovanne@fin.test" },
    expired,
  }) as unknown as User;

describe("authStorage — Persistência, Auto-cura e Hidratação (Domínio 4)", () => {
  it("save e clear gerenciam todas as 6 chaves de sessão no localStorage", () => {
    const token = createMockToken("save");
    authStorage.save(token);

    expect(authStorage.getToken()).toBe("jwt-access-save");
    expect(authStorage.getRefresh()).toBe("refresh-token-save");
    expect(authStorage.getUser()).toEqual({ id: "user-1", name: "Jovanne" });
    expect(authStorage.isExpired()).toBe(false);
    expect(localStorage.getItem("claims")).toContain("FIN:TRN_LER");

    authStorage.clear();
    for (const key of [
      "token",
      "refreshToken",
      "claims",
      "user",
      "userId",
      "expiresIn",
    ]) {
      expect(localStorage.getItem(key)).toBeNull();
    }
  });

  it("getToken rejeita valor corrompido '[object Object]' e hydrate preserva sessão no F5 quando há refreshToken", () => {
    authStorage.save(createMockToken("old"));
    localStorage.setItem("token", "[object Object]");
    localStorage.setItem("expiresIn", "1");

    expect(authStorage.getToken()).toBeNull();

    const hydrated = authStorage.hydrate();
    expect(hydrated.isAuthenticated).toBe(true);
    expect(hydrated.user).toEqual({ id: "user-1", name: "Jovanne" });
    expect(localStorage.getItem("token")).toBeNull();
    expect(authStorage.isExpired()).toBe(true);
  });

  it("hydrate limpa sessão expirada quando não existe refreshToken", () => {
    authStorage.save(createMockToken("exp"));
    localStorage.setItem("expiresIn", "1");
    localStorage.removeItem("refreshToken");

    const hydrated = authStorage.hydrate();
    expect(hydrated.isAuthenticated).toBe(false);
    expect(hydrated.user).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });
});

describe("OIDC Single-Flight e Interceptors Axios api.ts (Domínio 4)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("4 requisições paralelas com token OIDC expirado disparam apenas 1 signinSilent e anexam novo Bearer", async () => {
    vi.spyOn(oidcClient.userManager, "getUser").mockResolvedValue(
      createFakeOidcUser("jwt-access-expired", true),
    );
    const signinSilentSpy = vi
      .spyOn(oidcClient.userManager, "signinSilent")
      .mockImplementation(async () => {
        await new Promise((r) => setTimeout(r, 25));
        return createFakeOidcUser("jwt-access-novo-jwt", false);
      });

    const authHeadersRecebidos: string[] = [];

    server.use(
      http.get(`${API_URL}/api/transactions/balance`, ({ request }) => {
        authHeadersRecebidos.push(request.headers.get("authorization") ?? "");
        return HttpResponse.json({ success: true, data: 100 });
      }),
    );

    const responses = await Promise.all([
      api.get("api/transactions/balance"),
      api.get("api/transactions/balance"),
      api.get("api/transactions/balance"),
      api.get("api/transactions/balance"),
    ]);

    expect(signinSilentSpy).toHaveBeenCalledTimes(1);
    expect(responses).toHaveLength(4);
    expect(authHeadersRecebidos).toEqual([
      "Bearer jwt-access-novo-jwt",
      "Bearer jwt-access-novo-jwt",
      "Bearer jwt-access-novo-jwt",
      "Bearer jwt-access-novo-jwt",
    ]);
  });

  it("retenta 1x após 401 Unauthorized (clock skew) e dispara loginRedirect quando signinSilent falha", async () => {
    vi.spyOn(oidcClient.userManager, "getUser").mockResolvedValue(
      createFakeOidcUser("jwt-access-clock-skew", false),
    );
    vi.spyOn(oidcClient.userManager, "signinSilent").mockResolvedValueOnce(
      createFakeOidcUser("jwt-access-retry-ok", false),
    );

    let tentativas = 0;
    server.use(
      http.get(`${API_URL}/api/transactions/balance`, ({ request }) => {
        tentativas += 1;
        if (request.headers.get("authorization") === "Bearer jwt-access-clock-skew") {
          return new HttpResponse(null, { status: 401 });
        }
        return HttpResponse.json({ success: true, data: 999 });
      }),
    );

    const res = await api.get("api/transactions/balance");
    expect(tentativas).toBe(2);
    expect(res.data.data).toBe(999);

    // Agora testa falha no silent renew disparando loginRedirect
    vi.spyOn(oidcClient.userManager, "signinSilent").mockRejectedValueOnce(
      new Error("Refresh inválido"),
    );
    const signinRedirectSpy = vi
      .spyOn(oidcClient.userManager, "signinRedirect")
      .mockResolvedValueOnce();

    server.use(
      http.get(`${API_URL}/api/transactions/balance`, () => new HttpResponse(null, { status: 401 })),
    );

    await expect(api.get("api/transactions/balance")).rejects.toThrow();
    expect(signinRedirectSpy).toHaveBeenCalledTimes(1);
  });

  it("não persiste tokens OIDC em sessionStorage ou localStorage (InMemoryWebStorage)", async () => {
    window.sessionStorage.clear();
    window.localStorage.clear();

    const user = new User({
      access_token: "jwt-in-memory-only",
      id_token: "fake-id-token",
      refresh_token: "fake-refresh-token",
      token_type: "Bearer",
      scope: "openid profile email offline_access fin.api",
      profile: {
        sub: "user-1",
        iss: "https://localhost:7146",
        aud: "fin-web",
        exp: Math.floor(Date.now() / 1000) + 3600,
        iat: Math.floor(Date.now() / 1000),
      },
    });
    await oidcClient.userManager.storeUser(user);

    expect(window.sessionStorage.length).toBe(0);
    expect(window.localStorage.length).toBe(0);
    expect((await oidcClient.userManager.getUser())?.access_token).toBe(
      "jwt-in-memory-only",
    );

    await oidcClient.userManager.removeUser();
  });

  it("não dispara fallback de iframe no signinSilent quando não existe refresh_token", async () => {
    const userWithoutRefresh = {
      ...createFakeOidcUser("jwt-no-refresh", true),
      refresh_token: undefined,
    } as unknown as User;

    vi.spyOn(oidcClient.userManager, "getUser").mockResolvedValue(
      userWithoutRefresh,
    );
    const signinSilentSpy = vi.spyOn(oidcClient.userManager, "signinSilent");

    const renewed = await oidcClient.renewOidcTokenSingleFlight();

    expect(renewed).toBeNull();
    expect(signinSilentSpy).not.toHaveBeenCalled();
  });

  it("refreshAccessToken rejeita quando não há refreshToken armazenado", async () => {
    authStorage.clear();
    await expect(refreshAccessToken()).rejects.toThrow("Refresh token ausente");
  });
});
