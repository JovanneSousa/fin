import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse, delay } from "msw";
import { server } from "../mocks/server";
import { API_URL, AUTH_URL, createMockToken } from "../mocks/fixtures";
import { authStorage } from "../../src/Services/authStorage";
import {
  configureAuthSessionCallbacks,
  refreshAccessToken,
} from "../../src/Services/authRefresh";
import api from "../../src/Services/api";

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

describe("authRefresh Single-Flight e Interceptors Axios api.ts (Domínio 4)", () => {
  it("4 requisições paralelas com token expirado disparam apenas 1 POST /refresh-token e anexam novo Bearer", async () => {
    authStorage.save(createMockToken("expired"));
    localStorage.setItem("expiresIn", "1");

    let refreshCount = 0;
    const authHeadersRecebidos: string[] = [];
    const onRefreshSuccess = vi.fn();

    configureAuthSessionCallbacks({ onRefreshSuccess });

    server.use(
      http.post(`${AUTH_URL}/api/auth/refresh-token`, async ({ request }) => {
        refreshCount += 1;
        const body = (await request.json()) as {
          refreshToken: string;
          system: string;
        };
        expect(body.system).toBe("fin");
        expect(body.refreshToken).toBe("refresh-token-expired");
        await delay(25);
        return HttpResponse.json({
          success: true,
          data: { token: createMockToken("novo-jwt") },
        });
      }),
      http.get(`${API_URL}/api/transacoes/saldo`, ({ request }) => {
        authHeadersRecebidos.push(request.headers.get("authorization") ?? "");
        return HttpResponse.json({ success: true, data: 100 });
      }),
    );

    const responses = await Promise.all([
      api.get("api/transacoes/saldo"),
      api.get("api/transacoes/saldo"),
      api.get("api/transacoes/saldo"),
      api.get("api/transacoes/saldo"),
    ]);

    expect(refreshCount).toBe(1);
    expect(onRefreshSuccess).toHaveBeenCalledTimes(1);
    expect(responses).toHaveLength(4);
    expect(authHeadersRecebidos).toEqual([
      "Bearer jwt-access-novo-jwt",
      "Bearer jwt-access-novo-jwt",
      "Bearer jwt-access-novo-jwt",
      "Bearer jwt-access-novo-jwt",
    ]);
    expect(localStorage.getItem("token")).toBe("jwt-access-novo-jwt");
    expect(localStorage.getItem("refreshToken")).toBe("refresh-token-novo-jwt");
  });

  it("retenta 1x após 401 Unauthorized (clock skew) e dispara onAuthFailure quando o refresh falha", async () => {
    authStorage.save(createMockToken("clock-skew"));

    let tentativas = 0;
    server.use(
      http.get(`${API_URL}/api/transacoes/saldo`, ({ request }) => {
        tentativas += 1;
        if (request.headers.get("authorization") === "Bearer jwt-access-clock-skew") {
          return new HttpResponse(null, { status: 401 });
        }
        return HttpResponse.json({ success: true, data: 999 });
      }),
      http.post(`${AUTH_URL}/api/auth/refresh-token`, () =>
        HttpResponse.json({
          success: true,
          data: { token: createMockToken("retry-ok") },
        }),
      ),
    );

    const res = await api.get("api/transacoes/saldo");
    expect(tentativas).toBe(2);
    expect(res.data.data).toBe(999);

    // Agora testa falha de refresh acionando onAuthFailure e limpando localStorage
    const onAuthFailure = vi.fn();
    configureAuthSessionCallbacks({ onAuthFailure });
    localStorage.setItem("expiresIn", "1");

    server.use(
      http.post(`${AUTH_URL}/api/auth/refresh-token`, () =>
        HttpResponse.json(
          { success: false, errors: ["Refresh inválido"] },
          { status: 401 },
        ),
      ),
    );

    await expect(api.get("api/transacoes/saldo")).rejects.toThrow();
    expect(onAuthFailure).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("refreshToken")).toBeNull();
  });

  it("refreshAccessToken rejeita quando não há refreshToken armazenado", async () => {
    authStorage.clear();
    await expect(refreshAccessToken()).rejects.toThrow("Refresh token ausente");
  });
});
