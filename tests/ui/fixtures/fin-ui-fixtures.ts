import type { Page } from "@playwright/test";
import {
  createMockToken,
  mockCategorias,
  mockComparativo,
  mockCores,
  mockIcones,
  mockTransacoes,
} from "../../mocks/fixtures";

export interface SeedSessionOptions {
  theme: "light" | "dark";
  authenticated: boolean;
}

const encodeBase64Url = (obj: Record<string, unknown>): string =>
  Buffer.from(JSON.stringify(obj))
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

export async function seedFinSession(
  page: Page,
  { theme, authenticated }: SeedSessionOptions,
) {
  const token = createMockToken("e2e", 3600);
  const nowSeconds = Math.floor(Date.now() / 1000);
  const expiresAtSeconds = nowSeconds + 3600;
  const oidcAuthority = (
    process.env.VITE_OIDC_AUTHORITY || "https://localhost:7146"
  ).replace(/\/$/, "");
  const oidcClientId = process.env.VITE_OIDC_CLIENT_ID || "fin-web";

  await page.addInitScript(
    ({ selectedTheme }) => {
      // Executa limpeza apenas uma vez por aba para não apagar o state/PKCE
      // do oidc-client-ts durante o retorno para /auth/callback.
      if (!window.sessionStorage.getItem("__fin_e2e_initialized")) {
        window.localStorage.clear();
        window.sessionStorage.clear();
        window.localStorage.setItem("theme", selectedTheme);
        window.sessionStorage.setItem("__fin_e2e_initialized", "1");
      }
    },
    { selectedTheme: theme },
  );

  if (authenticated) {
    let lastNonce = "e2e-nonce";

    await page.route(
      `${oidcAuthority}/.well-known/openid-configuration`,
      async (route) => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: { "access-control-allow-origin": "*" },
          body: JSON.stringify({
            issuer: oidcAuthority,
            authorization_endpoint: `${oidcAuthority}/connect/authorize`,
            token_endpoint: `${oidcAuthority}/connect/token`,
            end_session_endpoint: `${oidcAuthority}/connect/endsession`,
            revocation_endpoint: `${oidcAuthority}/connect/revoke`,
            jwks_uri: `${oidcAuthority}/.well-known/jwks`,
          }),
        });
      },
    );

    await page.route(`${oidcAuthority}/connect/authorize*`, async (route) => {
      const reqUrl = new URL(route.request().url());
      const state = reqUrl.searchParams.get("state") ?? "";
      const redirectUri = reqUrl.searchParams.get("redirect_uri") ?? "";
      lastNonce = reqUrl.searchParams.get("nonce") ?? lastNonce;

      const callbackUrl = new URL(redirectUri);
      callbackUrl.searchParams.set("code", "e2e-auth-code");
      callbackUrl.searchParams.set("state", state);

      await route.fulfill({
        status: 302,
        headers: { location: callbackUrl.toString() },
      });
    });

    await page.route(`${oidcAuthority}/connect/token`, async (route) => {
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({
          status: 204,
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "POST, OPTIONS",
            "access-control-allow-headers": "*",
          },
        });
        return;
      }

      const idTokenHeader = encodeBase64Url({ alg: "RS256", typ: "JWT" });
      const idTokenPayload = encodeBase64Url({
        iss: oidcAuthority,
        aud: oidcClientId,
        sub: token.userToken.id,
        name: token.userToken.name,
        preferred_username: "jovanne@fin.test",
        email: "jovanne@fin.test",
        nonce: lastNonce,
        iat: nowSeconds,
        exp: expiresAtSeconds,
      });
      const fakeIdToken = `${idTokenHeader}.${idTokenPayload}.e2e-sig`;

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: { "access-control-allow-origin": "*" },
        body: JSON.stringify({
          access_token: token.accessToken,
          id_token: fakeIdToken,
          refresh_token: token.refreshToken,
          token_type: "Bearer",
          expires_in: 3600,
          scope: "openid profile email offline_access fin.api",
        }),
      });
    });
  }
}

export async function installFinApiMocks(page: Page) {
  // Mocks determinísticos de Auth.Api
  await page.route("**/api/auth/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/login") || url.includes("/refresh-token")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: { token: createMockToken("e2e-refresh", 3600) },
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true, data: true }),
    });
  });

  // Mocks determinísticos de Fin-API
  await page.route("**/api/transactions/**", async (route) => {
    const url = route.request().url();
    const method = route.request().method();

    if (url.includes("/api/transactions/monthly-summary")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: mockComparativo }),
      });
      return;
    }

    if (url.includes("/api/transactions/balance-summary")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: {
            realBalance: 3950,
            projectedBalance: 3650,
            pendingIncome: 0,
            pendingExpense: 300,
          },
        }),
      });
      return;
    }

    if (url.includes("/api/transactions/balance")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: 3950 }),
      });
      return;
    }

    if (url.includes("/api/transactions/period")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: mockTransacoes }),
      });
      return;
    }

    if (method === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: mockTransacoes[0] }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true, data: true }),
    });
  });

  await page.route("**/api/categories**", async (route) => {
    const url = route.request().url();
    const method = route.request().method();

    if (url.includes("/api/categories/icons")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: mockIcones }),
      });
      return;
    }

    if (url.includes("/api/categories/colors")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: mockCores }),
      });
      return;
    }

    if (method === "GET" && /\/api\/categories\/[^/?]+/.test(url)) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: mockCategorias[0] }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true, data: mockCategorias }),
    });
  });

  await page.route("**/api/users/me**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        data: {
          id: "user-1",
          name: "Jovanne",
          email: "jovanne@fin.test",
        },
      }),
    });
  });
}
