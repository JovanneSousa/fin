import type { Page } from "@playwright/test";
import {
  createMockToken,
  mockCategorias,
  mockComparativo,
  mockCores,
  mockIcones,
  mockTransacoes,
} from "../../mocks/fixtures";

const TRANSPARENT_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

export interface SeedSessionOptions {
  theme: "light" | "dark";
  authenticated: boolean;
}

export async function seedFinSession(
  page: Page,
  { theme, authenticated }: SeedSessionOptions,
) {
  const token = createMockToken("e2e", 3600);
  const expiresAt = Date.now() + 3_600_000;

  await page.addInitScript(
    ({ selectedTheme, isAuth, mockToken, mockExpiresAt }) => {
      window.localStorage.clear();
      window.localStorage.setItem("theme", selectedTheme);

      if (isAuth) {
        window.localStorage.setItem("token", mockToken.accessToken);
        window.localStorage.setItem("refreshToken", mockToken.refreshToken);
        window.localStorage.setItem(
          "claims",
          JSON.stringify(mockToken.userToken),
        );
        window.localStorage.setItem("user", mockToken.userToken.name);
        window.localStorage.setItem("userId", mockToken.userToken.id);
        window.localStorage.setItem("expiresIn", String(mockExpiresAt));
      }
    },
    {
      selectedTheme: theme,
      isAuth: authenticated,
      mockToken: token,
      mockExpiresAt: expiresAt,
    },
  );
}

export async function installFinApiMocks(page: Page) {
  const transparentPng = Buffer.from(TRANSPARENT_PNG_BASE64, "base64");

  // Evita dependência de rede externa para o asset legado da Colorlib em /auth
  await page.route("https://colorlib.com/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "image/png",
      body: transparentPng,
    });
  });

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
