import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PlanningPage from "../../src/pages/PlanningPage";
import Header from "../../src/components/Header";
import { Tabs } from "../../src/Utils/Enums/Tabs";
import { renderWithProviders } from "../helpers/renderWithProviders";

describe("Fase 4 — Planejamento Ativo (/planejamento)", () => {
  it("renderiza aba Orçamentos, alterna para Equilíbrio 50/30/20 e classifica categoria inline", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PlanningPage />);

    // Aba 1: Orçamentos
    expect(await screen.findByText("Total Planejado")).toBeInTheDocument();
    expect(screen.getByText("Moradia")).toBeInTheDocument();
    expect(screen.getByText("Atenção")).toBeInTheDocument();

    // Aba 2: Equilíbrio 50/30/20
    await user.click(
      screen.getByRole("tab", { name: /Equilíbrio 50\/30\/20/i }),
    );
    expect(await screen.findByText("Regra 50/30/20")).toBeInTheDocument();
    expect(screen.getByText("Gastos sem balde definido")).toBeInTheDocument();
    expect(screen.getByText("Outros Gastos")).toBeInTheDocument();

    // Classificação inline de categoria sem balde
    const bucketSelect = screen.getByLabelText(
      /Classificar balde da categoria Outros Gastos/i,
    );
    await user.selectOptions(bucketSelect, "1");
    expect(
      await screen.findByText(/Categoria classificada na regra 50\/30\/20/i),
    ).toBeInTheDocument();
  });

  it("mascara valores em /planejamento quando o Modo Privacidade está ativo", async () => {
    localStorage.removeItem("fin_privacy_mode");
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <Header activeTabs={Tabs.PLANEJAMENTO} />
        <PlanningPage />
      </>,
    );

    expect(await screen.findByText("Total Planejado")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Ocultar valores/i }));

    expect(screen.getAllByText("R$ •••••").length).toBeGreaterThan(0);
    localStorage.removeItem("fin_privacy_mode");
  });
});
