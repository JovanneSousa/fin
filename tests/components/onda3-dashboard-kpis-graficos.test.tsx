import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../helpers/renderWithProviders";
import Seletor from "../../src/components/Seletor";
import CardCategories from "../../src/components/CardCategories";
import GraficoBarras from "../../src/components/Graficos/GraficoBarras";
import GraficoRosca from "../../src/components/Graficos/GraficoRosca";
import { tiposCard } from "../../src/Utils";
import { initialState as txInitialState } from "../../src/Store/reducers/transactions";

describe("Onda 3 — Dashboard, Contexto de Período, 4 KPI Cards e Gráficos Responsivos", () => {
  it("Seletor (page=main): exibe contexto do painel, expande grade de meses e mostra atalho 'Mês atual' fora do mês corrente", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Seletor page="main" />, {
      preloadedState: {
        transactions: {
          ...txInitialState,
          periodoSelecionado: {
            ...txInitialState.periodoSelecionado,
            startDate: "2024-01-01",
            endDate: "2024-01-31",
            mesReferencia: "2024-01-01",
            status: "succeeded",
          },
        },
      },
    });

    expect(screen.getByText("Período do painel")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Mês atual" }),
    ).toBeInTheDocument();

    const trigger = screen.getByRole("button", { name: /janeiro/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Jan" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("CardCategories: diferencia 'Acumulado' vs 'No período', usa tabular-nums e trata erro com retry", () => {
    renderWithProviders(
      <>
        <CardCategories type={tiposCard.saldoAtual} />
        <CardCategories type={tiposCard.receita} />
      </>,
      {
        preloadedState: {
          transactions: {
            ...txInitialState,
            getSaldoTotal: 2500,
            statusSaldoTotal: "succeeded",
            periodoSelecionado: {
              ...txInitialState.periodoSelecionado,
              status: "failed",
              error: "Falha de rede",
              startDate: "2026-12-01",
              endDate: "2026-12-31",
            },
          },
        },
      },
    );

    expect(screen.getByText("Saldo Atual")).toBeInTheDocument();
    expect(screen.getByText("Acumulado")).toBeInTheDocument();
    expect(screen.getByText(/2\.500,00/)).toHaveClass("tabular-nums");

    expect(screen.getByText("Receita")).toBeInTheDocument();
    expect(screen.getByText("No período")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /tentar novamente/i }),
    ).toBeInTheDocument();
  });

  it("GraficoBarras: exibe CTA 'Nova despesa' no estado empty e 'Tentar novamente' no estado error", () => {
    const { rerender } = renderWithProviders(<GraficoBarras />, {
      preloadedState: {
        transactions: {
          ...txInitialState,
          periodoSelecionado: {
            ...txInitialState.periodoSelecionado,
            items: [],
            status: "succeeded",
          },
        },
      },
    });

    expect(
      screen.getByRole("heading", { level: 2, name: "Visão Geral" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /nova despesa/i }),
    ).toBeInTheDocument();

    rerender(<GraficoBarras />);
    renderWithProviders(<GraficoBarras />, {
      preloadedState: {
        transactions: {
          ...txInitialState,
          periodoSelecionado: {
            ...txInitialState.periodoSelecionado,
            items: [],
            status: "failed",
            error: "Erro ao consultar período",
          },
        },
      },
    });

    expect(
      screen.getByRole("button", { name: /tentar novamente/i }),
    ).toBeInTheDocument();
  });

  it("GraficoRosca: alterna Despesa/Receita com aria-pressed e exibe CTA correspondente quando vazio", async () => {
    const user = userEvent.setup();
    renderWithProviders(<GraficoRosca />, {
      preloadedState: {
        transactions: {
          ...txInitialState,
          periodoSelecionado: {
            ...txInitialState.periodoSelecionado,
            items: [],
            status: "succeeded",
          },
        },
      },
    });

    const btnDespesa = screen.getByRole("button", { name: "Despesa" });
    const btnReceita = screen.getByRole("button", { name: "Receita" });
    expect(btnDespesa).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: /nova despesa/i }),
    ).toBeInTheDocument();

    await user.click(btnReceita);
    expect(btnReceita).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: /nova receita/i }),
    ).toBeInTheDocument();
  });
});
