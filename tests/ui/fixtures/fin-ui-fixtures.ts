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

export async function seedFinSession(
  page: Page,
  { theme, authenticated }: SeedSessionOptions,
) {
  const token = createMockToken("e2e", 3600);
  const expiresAtSeconds = Math.floor(Date.now() / 1000) + 3600;
  const oidcAuthority =
    process.env.VITE_OIDC_AUTHORITY || "https://localhost:7146";
  const oidcClientId = process.env.VITE_OIDC_CLIENT_ID || "fin-web";
  const oidcStorageKey = `oidc.user:${oidcAuthority}:${oidcClientId}`;

  await page.addInitScript(
    ({ selectedTheme, isAuth, mockToken, mockExpiresAtSeconds, storageKey }) => {
      window.localStorage.clear();
      window.sessionStorage.clear();
      window.localStorage.setItem("theme", selectedTheme);

      if (isAuth) {
        const oidcUser = {
          access_token: mockToken.accessToken,
          id_token: "fake-e2e-id-token",
          refresh_token: mockToken.refreshToken,
          token_type: "Bearer",
          scope: "openid profile email offline_access fin.api",
          profile: {
            sub: mockToken.userToken.id,
            name: mockToken.userToken.name,
            preferred_username: "jovanne@fin.test",
            email: "jovanne@fin.test",
          },
          expires_at: mockExpiresAtSeconds,
        };
        window.sessionStorage.setItem(storageKey, JSON.stringify(oidcUser));
      }
    },
    {
      selectedTheme: theme,
      isAuth: authenticated,
      mockToken: token,
      mockExpiresAtSeconds: expiresAtSeconds,
      storageKey: oidcStorageKey,
    },
  );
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
  await page.route("**/api/transacoes/**", async (route) => {
    const url = route.request().url();
    const method = route.request().method();

    if (url.includes("/api/transacoes/saldo-mes")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: mockComparativo }),
      });
      return;
    }

    if (url.includes("/api/transacoes/saldo")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: 3950 }),
      });
      return;
    }

    if (url.includes("/api/transacoes/periodo")) {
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

    if (url.includes("/api/categories/icones")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: mockIcones }),
      });
      return;
    }

    if (url.includes("/api/categories/cores")) {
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

  await page.route("**/api/usuarios**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        data: {
          id: "user-1",
          nome: "Jovanne",
          email: "jovanne@fin.test",
        },
      }),
    });
  });
}
