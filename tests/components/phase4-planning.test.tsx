import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PlanningPage from "../../src/pages/PlanningPage";
import Header from "../../src/components/Header";
import { CategoriaTabela } from "../../src/components/Tabela/CategoriaTabela";
import { Tabs } from "../../src/Utils/Enums/Tabs";
import { renderWithProviders } from "../helpers/renderWithProviders";

describe("Fase 4 — Planejamento Ativo (/planejamento)", () => {
  it("renderiza aba Orçamentos e alterna para Equilíbrio 50/30/20 com atalho para Categorias", async () => {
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
    expect(screen.getByText(/Livre:/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Classificar em Categorias/i }),
    ).toHaveAttribute("href", "/categorias");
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

  it("permite alterar a classificação 50/30/20 diretamente na coluna da aba Categorias (Despesas)", async () => {
    const user = userEvent.setup();
    renderWithProviders(<CategoriaTabela />, {
      preloadedState: {
        categories: {
          items: {
            receita: [],
            despesa: [
              {
                id: "cat-casa",
                name: "Casa",
                type: 1,
                colorId: "cor-1",
                iconId: "icon-1",
                color: { id: "cor-1", url: "#2563eb" },
                icon: { id: "icon-1", name: "casa", url: "faHouse" as never },
                isDefault: true,
                allocationBucket: 1,
              },
            ],
            status: "succeeded",
            error: null,
          },
          itemById: { item: null, status: "idle", error: null },
          icone: { item: [], status: "succeeded", error: null },
          cores: { item: [], status: "succeeded", error: null },
          create: { status: "idle", error: null, success: null },
          loadingDelete: false,
          errorDelete: null,
          successDelete: null,
          update: { status: "idle", error: null, success: null },
        },
      },
    });

    const select = screen.getByLabelText(/Classificação 50\/30\/20 de Casa/i);
    expect(select).toHaveValue("1");

    await user.selectOptions(select, "2");
    expect(
      await screen.findByText(/Classificação da categoria atualizada/i),
    ).toBeInTheDocument();
  });

  it("exibe saudação no Header apenas na aba Dashboard e oculta nas demais abas", async () => {
    const { rerender } = renderWithProviders(
      <Header activeTabs={Tabs.DASHBOARD} />,
    );
    expect(await screen.findByText(/Olá,/i)).toBeInTheDocument();

    rerender(<Header activeTabs={Tabs.PLANEJAMENTO} />);
    expect(screen.queryByText(/Olá,/i)).not.toBeInTheDocument();
  });
});
