import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import ReportsPage from "../../src/pages/ReportsPage";
import ExecutiveSummaryStrip from "../../src/components/Dashboards/ExecutiveSummaryStrip";
import Header from "../../src/components/Header";
import { Tabs } from "../../src/Utils/Enums/Tabs";
import { renderWithProviders } from "../helpers/renderWithProviders";

describe("Fase 3 — Patrimônio Líquido, Fluxo Projetado, Saúde/DRE e Calendário", () => {
  it("renderiza aba Patrimônio & Evolução e alterna entre as 4 abas em /relatorios", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ReportsPage />);

    // Aba 1: Patrimônio & Evolução
    expect(await screen.findByText("Patrimônio líquido")).toBeInTheDocument();
    expect(screen.getByText("Passivos de cartão")).toBeInTheDocument();
    expect(screen.getByText("Distribuição por carteira")).toBeInTheDocument();

    // Aba 2: Fluxo Projetado (com alerta de saldo negativo)
    await user.click(screen.getByRole("tab", { name: /Fluxo Projetado/i }));
    expect(
      await screen.findByText(/Risco de saldo negativo projetado/i),
    ).toBeInTheDocument();
    expect(screen.getByText("Detalhamento mensal do fluxo")).toBeInTheDocument();

    // Aba 3: Saúde & Comparativos / DRE
    await user.click(
      screen.getByRole("tab", { name: /Saúde & Comparativos/i }),
    );
    expect(await screen.findByText("Taxa de poupança")).toBeInTheDocument();
    expect(screen.getByText("DRE Pessoal por categoria")).toBeInTheDocument();
    expect(screen.getAllByText("Moradia").length).toBeGreaterThan(0);

    // Aba 4: Calendário Financeiro
    await user.click(screen.getByRole("tab", { name: /Calendário/i }));
    expect(
      (await screen.findAllByText("Fatura Nubank (2026-12)")).length,
    ).toBeGreaterThan(0);
  });

  it("exibe faixa executiva no Dashboard com alerta de fluxo e navega para /relatorios", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/dashboard" element={<ExecutiveSummaryStrip />} />
        <Route path="/relatorios" element={<div>Central Relatórios</div>} />
      </Routes>,
      { route: "/dashboard" },
    );

    expect(await screen.findByText("Patrimônio líquido")).toBeInTheDocument();
    expect(screen.getByText(/Risco em jan-27/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Ver relatórios/i }));
    expect(screen.getByText("Central Relatórios")).toBeInTheDocument();
  });

  it("mascara valores em /relatorios quando o Modo Privacidade está ativo", async () => {
    localStorage.removeItem("fin_privacy_mode");
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <Header activeTabs={Tabs.RELATORIOS} />
        <ReportsPage />
      </>,
    );

    expect(await screen.findByText("Patrimônio líquido")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Ocultar valores/i }));

    expect(screen.getAllByText("R$ •••••").length).toBeGreaterThan(0);
    localStorage.removeItem("fin_privacy_mode");
  });
});
