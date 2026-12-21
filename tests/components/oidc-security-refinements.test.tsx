import { describe, expect, it, vi, afterEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../helpers/renderWithProviders";
import AuthCallbackPage from "../../src/pages/AuthCallbackPage";
import LogoutCallbackPage from "../../src/pages/LogoutCallbackPage";
import PrivateRoute from "../../src/routes/PrivateRoutes";
import * as oidcClient from "../../src/Services/oidcClient";

describe("Refinamentos de Segurança OIDC (AuthCallback, LogoutCallback, PrivateRoute)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState({}, "", "/");
  });

  it("AuthCallbackPage ignora error_description arbitrário da URL e usa prompt=login ao trocar de conta", async () => {
    const user = userEvent.setup();
    window.history.replaceState(
      {},
      "",
      "/auth/callback?error=access_denied&error_description=TEXTO_PHISHING_INJETADO",
    );

    const loginRedirectSpy = vi
      .spyOn(oidcClient, "loginRedirect")
      .mockResolvedValue();

    renderWithProviders(<AuthCallbackPage />, {
      route: "/auth/callback?error=access_denied&error_description=TEXTO_PHISHING_INJETADO",
    });

    expect(screen.getByText("Acesso não autorizado")).toBeInTheDocument();
    expect(
      screen.queryByText(/TEXTO_PHISHING_INJETADO/i),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Trocar de conta/i }));
    expect(loginRedirectSpy).toHaveBeenCalledWith("/dashboard", {
      prompt: "login",
    });
  });

  it("LogoutCallbackPage chama signoutRedirectCallback para finalizar o estado OIDC", async () => {
    const signoutCallbackSpy = vi
      .spyOn(oidcClient.userManager, "signoutRedirectCallback")
      .mockResolvedValue({} as never);

    renderWithProviders(<LogoutCallbackPage />, {
      route: "/auth/logout-callback",
    });

    await waitFor(() => {
      expect(signoutCallbackSpy).toHaveBeenCalledTimes(1);
    });
  });

  it("PrivateRoute exibe erro recuperável quando loginRedirect falha (Identix indisponível)", async () => {
    vi.spyOn(oidcClient, "loginRedirect").mockRejectedValueOnce(
      new Error("Network error"),
    );

    renderWithProviders(<PrivateRoute />, {
      route: "/dashboard",
      preloadedState: {
        auth: {
          login: { loading: false, error: null },
          register: { loading: false, error: null, success: null },
          forgot: { loading: false, error: null, success: null },
          reset: { loading: false, error: null, success: null },
          isAuthLoading: false,
          isAuthenticated: false,
          user: null,
        },
      },
    });

    expect(
      await screen.findByText("Serviço de autenticação indisponível"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Tentar novamente/i }),
    ).toBeInTheDocument();
  });
});
