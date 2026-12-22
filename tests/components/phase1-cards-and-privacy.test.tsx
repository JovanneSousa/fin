import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CardsPage from "../../src/pages/CardsPage";
import Header from "../../src/components/Header";
import TransacaoPage from "../../src/pages/TransacaoPage";
import { Tabs } from "../../src/Utils/Enums/Tabs";
import { renderWithProviders } from "../helpers/renderWithProviders";

describe("Fase 1 — Cartões de Crédito, Faturas, Assinaturas e Modo Privacidade", () => {
  it("renderiza cartões com melhor dia de compra, fatura atual e permite pagar fatura", async () => {
    const user = userEvent.setup();
    renderWithProviders(<CardsPage />);

    expect(await screen.findByText("Nubank")).toBeInTheDocument();
    expect(screen.getByText(/Melhor dia: 11/i)).toBeInTheDocument();
    expect(await screen.findByText("Monitor 4K (1/3)")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Pagar fatura/i }));
    await waitFor(() => {
      expect(screen.getByText("Paga")).toBeInTheDocument();
    });
  });

  it("exibe o Painel de Assinaturas no topo da aba Recorrências", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TransacaoPage />);

    await user.click(screen.getByRole("tab", { name: /Recorrências/i }));
    expect(await screen.findByText(/Custo Mensal \(Assinaturas\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Custo Anualizado/i)).toBeInTheDocument();
  });

  it("alterna o Modo Privacidade no Header e mascara valores", async () => {
    localStorage.removeItem("fin_privacy_mode");
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <Header activeTabs={Tabs.CARTOES} />
        <CardsPage />
      </>,
    );

    expect(await screen.findByText("Nubank")).toBeInTheDocument();
    const toggleBtn = screen.getByRole("button", { name: /Ocultar valores/i });
    await user.click(toggleBtn);

    expect(screen.getByRole("button", { name: /Mostrar valores/i })).toBeInTheDocument();
    expect(screen.getAllByText("R$ •••••").length).toBeGreaterThan(0);
    localStorage.removeItem("fin_privacy_mode");
  });
});
