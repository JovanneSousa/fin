import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { renderWithProviders } from "../helpers/renderWithProviders";
import ExecutiveSummaryStrip from "../../src/components/Dashboards/ExecutiveSummaryStrip";
import FormReceita from "../../src/components/FormNew/FormReceita";
import {
  computePeriodTotals,
  formatCompactCurrencyTick,
  groupTransactionsByCategory,
} from "../../src/Utils/transactionTotals";
import {
  TransactionNature,
  TransactionStatus,
  TransactionType,
} from "../../src/Utils/Enums/Transacao";
import type { Transacao } from "../../src/Store/reducers/transactions";

const API_URL = "http://localhost:5222";

describe("Módulo 1 (Dashboard) — Cálculos, Erros 500 e Preservação de Campos", () => {
  it("computePeriodTotals e groupTransactionsByCategory ignoram transferências, faturas e canceladas e abatem estornos", () => {
    const items = [
      {
        id: "1",
        titulo: "Salário",
        valor: 5000,
        type: TransactionType.Renda,
        nature: TransactionNature.Income,
        status: TransactionStatus.Settled,
        categoriaId: "c1",
        categoria: { id: "c1", name: "Salário", cor: { id: "cor1", url: "#16a34a" } },
      },
      {
        id: "2",
        titulo: "Mercado",
        valor: 600,
        type: TransactionType.Despesa,
        nature: TransactionNature.Expense,
        status: TransactionStatus.Settled,
        categoriaId: "c2",
        categoria: { id: "c2", name: "Alimentação", cor: { id: "cor2", url: "#dc2626" } },
      },
      {
        id: "3",
        titulo: "Estorno Mercado",
        valor: 100,
        type: TransactionType.Renda,
        nature: TransactionNature.Refund,
        status: TransactionStatus.Settled,
        categoriaId: "c2",
        categoria: { id: "c2", name: "Alimentação", cor: { id: "cor2", url: "#dc2626" } },
      },
      {
        id: "4",
        titulo: "Transferência para Poupança",
        valor: 1000,
        type: TransactionType.Despesa,
        nature: TransactionNature.Transfer,
        status: TransactionStatus.Settled,
        categoriaId: "sys-transfer",
        categoria: { id: "sys-transfer", name: "Transferência" },
      },
      {
        id: "5",
        titulo: "Pagamento Fatura",
        valor: 800,
        type: TransactionType.Despesa,
        nature: TransactionNature.InvoiceSettlement,
        status: TransactionStatus.Settled,
        categoriaId: "sys-inv",
        categoria: { id: "sys-inv", name: "Pagamento de fatura" },
      },
      {
        id: "6",
        titulo: "Compra cancelada",
        valor: 999,
        type: TransactionType.Despesa,
        nature: TransactionNature.Expense,
        status: TransactionStatus.Cancelled,
        categoriaId: "c2",
        categoria: { id: "c2", name: "Alimentação" },
      },
    ] as unknown as Transacao[];

    const totals = computePeriodTotals(items);
    expect(totals).toEqual({ receita: 5000, despesa: 500, balanco: 4500 });

    const expGroups = groupTransactionsByCategory(items, TransactionType.Despesa);
    expect(expGroups).toEqual([
      { name: "Alimentação", value: 500, color: "#dc2626" },
    ]);

    const incGroups = groupTransactionsByCategory(items, TransactionType.Renda);
    expect(incGroups).toEqual([
      { name: "Salário", value: 5000, color: "#16a34a" },
    ]);
  });

  it("formatCompactCurrencyTick formata valores altos sem quebra ou corte no eixo Y", () => {
    expect(formatCompactCurrencyTick(140000)).toBe("R$ 140k");
    expect(formatCompactCurrencyTick(1500)).toBe("R$ 1,5k");
    expect(formatCompactCurrencyTick(1200000)).toBe("R$ 1,2M");
    expect(formatCompactCurrencyTick(500)).toBe("R$ 500");
  });

  it("ExecutiveSummaryStrip exibe estado de erro com Tentar novamente quando os 3 endpoints retornam 500", async () => {
    server.use(
      http.get(`${API_URL}/api/reports/net-worth`, () =>
        HttpResponse.json({ success: false, errors: ["Erro 500"] }, { status: 500 }),
      ),
      http.get(`${API_URL}/api/reports/financial-health`, () =>
        HttpResponse.json({ success: false, errors: ["Erro 500"] }, { status: 500 }),
      ),
      http.get(`${API_URL}/api/reports/cash-flow-forecast`, () =>
        HttpResponse.json({ success: false, errors: ["Erro 500"] }, { status: 500 }),
      ),
    );

    renderWithProviders(<ExecutiveSummaryStrip />);

    expect(
      await screen.findByText(/Não foi possível carregar o resumo patrimonial/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Tentar novamente/i }),
    ).toBeInTheDocument();
  });

  it("FormReceita preserva valores digitados e exibe erro quando POST /api/transacoes retorna 500, e limpa ao ter sucesso", async () => {
    const user = userEvent.setup();
    server.use(
      http.post(`${API_URL}/api/transacoes`, () =>
        HttpResponse.json(
          { success: false, errors: ["Falha simulada no servidor"] },
          { status: 500 },
        ),
      ),
    );

    renderWithProviders(<FormReceita size="small" />, {
      preloadedState: {
        categories: {
          items: {
            receita: [
              {
                id: "cat-sal",
                name: "Salário",
                type: 0,
                corId: "cor-1",
                iconId: "icon-1",
                cor: { id: "cor-1", url: "#16a34a" },
                icone: { id: "icon-1", name: "sal", url: "faWallet" as never },
              },
            ],
            despesa: [],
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

    const descInput = screen.getByLabelText("Descrição");
    const valInput = screen.getByLabelText("Valor");
    const catSelect = screen.getByLabelText("Categoria");

    await user.type(descInput, "Bônus QA");
    await user.type(valInput, "250");
    await user.selectOptions(catSelect, "cat-sal");
    await user.click(screen.getByRole("button", { name: /Adicionar Transação/i }));

    // Em caso de erro 500: exibe feedback de erro e MANTÉM os valores digitados
    expect(
      (await screen.findAllByText(/Falha simulada no servidor/i)).length,
    ).toBeGreaterThan(0);
    expect(descInput).toHaveValue("Bônus QA");
    expect(valInput).toHaveValue("250");

    // Restaura sucesso e reenvia: limpa os campos
    server.resetHandlers();
    await user.click(screen.getByRole("button", { name: /Adicionar Transação/i }));

    expect(
      await screen.findByText(/Receita registrada com sucesso/i),
    ).toBeInTheDocument();
    expect(descInput).toHaveValue("");
  });
});
