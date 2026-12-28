import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { renderWithProviders } from "../helpers/renderWithProviders";
import Header from "../../src/components/Header";
import Sidebar from "../../src/components/SideBar";
import Auth from "../../src/components/Auth";
import ReportsPage from "../../src/pages/ReportsPage";
import { Tabs } from "../../src/Utils/Enums/Tabs";
import * as oidcClient from "../../src/Services/oidcClient";

describe("Onda 2 — Shell (Header + Sidebar), Auth (/auth) e Relatórios (/relatorios)", () => {
  it("Header: renderiza h1 semântico, alterna tema pelo seletor de tema e executa logout pelo botão Sair", async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(
      <Routes>
        <Route path="/dashboard" element={<Header activeTabs={Tabs.DASHBOARD} />} />
        <Route path="/auth" element={<div>Tela de Autenticação</div>} />
      </Routes>,
      {
        route: "/dashboard",
        preloadedState: {
          usuarios: {
            fetch: {
              user: { id: "u1", nome: "Jovanne", email: "jovanne@fin.test" },
              status: "succeeded",
              error: null,
            },
          },
        },
      },
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Dashboard" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Jovanne")).toBeInTheDocument();

    const themeBtn = screen.getByRole("button", { name: /personalizar tema/i });
    expect(store.getState().theme.dark).toBe(false);
    await user.click(themeBtn);
    await user.click(screen.getByRole("radio", { name: /^escuro$/i }));
    expect(store.getState().theme.dark).toBe(true);
    expect(
      screen.getByRole("radio", { name: /^escuro$/i }),
    ).toHaveAttribute("aria-checked", "true");

    const logoutSpy = vi
      .spyOn(oidcClient, "logoutRedirect")
      .mockResolvedValueOnce();

    await user.click(screen.getByRole("button", { name: /sair/i }));
    expect(logoutSpy).toHaveBeenCalledTimes(1);
    expect(store.getState().auth.isAuthenticated).toBe(false);
    logoutSpy.mockRestore();
  });

  it("Sidebar + ButtonNovo: botão de recolher acessível, 4 abas presentes e menu + Novo fecha com Escape", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Sidebar activeTab={Tabs.DASHBOARD} />);

    const collapseBtn = screen.getByRole("button", {
      name: /recolher menu lateral/i,
    });
    expect(collapseBtn).toHaveAttribute("aria-expanded", "true");
    await user.click(collapseBtn);
    expect(
      screen.getByRole("button", { name: /expandir menu lateral/i }),
    ).toHaveAttribute("aria-expanded", "false");

    const newBtn = screen.getByRole("button", { name: /novo lançamento/i });
    await user.click(newBtn);
    expect(newBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menuitem", { name: "Despesa" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Receita" })).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Categoria" }),
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(newBtn).toHaveAttribute("aria-expanded", "false");
  });

  it("Auth: campos possuem labels visíveis, visitante integrado e alternância por <button>", async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(
      <Auth resetPassData={{ email: null, token: null }} />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Login" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toBeInTheDocument();
    expect(screen.getByLabelText("Senha")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /entrar como visitante/i }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /personalizar tema/i }),
    );
    await user.click(screen.getByRole("radio", { name: /^escuro$/i }));
    expect(store.getState().theme.dark).toBe(true);

    await user.click(screen.getByRole("button", { name: /criar uma conta/i }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Registrar" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Nome")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /voltar para o login/i }),
    );
    await user.click(
      screen.getByRole("button", { name: /esqueci minha senha/i }),
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Recuperar senha" }),
    ).toBeInTheDocument();
  });

  it("ReportsPage: renderiza central de relatórios com 4 abas estruturadas", async () => {
    renderWithProviders(
      <Routes>
        <Route path="/relatorios" element={<ReportsPage />} />
      </Routes>,
      { route: "/relatorios" },
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Relatórios e Patrimônio" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: /Patrimônio & Evolução/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: /Fluxo Projetado/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: /Saúde & Comparativos/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Calendário/i })).toBeInTheDocument();
  });
});
