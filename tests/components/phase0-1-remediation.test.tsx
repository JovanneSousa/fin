import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { renderWithProviders } from "../helpers/renderWithProviders";
import FormDespesa from "../../src/components/FormNew/FormDespesa";
import TransacaoTabela from "../../src/components/Tabela/TransacaoTabela";
import FormNewProvider from "../../src/contexts/FormNew/FormNewProvider";
import { getCategories } from "../../src/Store/reducers/categories";

describe("Saneamento Fases 0 e 1 — Despesa no Cartão e Modo Privacidade", () => {
  it("FormDespesa permite selecionar Cartão de Crédito e enviar creditCardId no POST /api/transacoes/novo", async () => {
    const user = userEvent.setup();
    let capturedBody: Record<string, unknown> | undefined;

    server.use(
      http.post("*/api/transacoes/novo", async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        capturedBody = body;
        return HttpResponse.json({
          success: true,
          data: {
            id: "tx-card-new",
            titulo: body.description,
            valor: body.amount,
            categoriaId: body.categoryId,
            dataMovimentacao: body.transactionDate,
            isRecurring: false,
            type: 1,
            creditCardId: body.creditCardId,
            invoiceId: "inv-1",
          },
        });
      }),
    );

    const { store } = renderWithProviders(<FormDespesa size="small" />);
    await store.dispatch(getCategories());

    const cardRadio = screen.getByRole("radio", { name: /Cartão de Crédito/i });
    await user.click(cardRadio);

    await waitFor(() => {
      expect(screen.getByLabelText("Cartão")).toBeInTheDocument();
    });

    const despesaCat = store.getState().categories.items.despesa[0];
    expect(despesaCat).toBeDefined();

    await user.type(screen.getByLabelText("Descrição"), "Almoço Cartão");
    await user.type(screen.getByLabelText("Valor"), "85");
    await user.selectOptions(screen.getByLabelText("Categoria"), despesaCat.id);
    await user.click(
      screen.getByRole("button", { name: /Adicionar Transação/i }),
    );

    await waitFor(() => {
      expect(capturedBody).toBeDefined();
    });

    expect(capturedBody?.creditCardId).toBeTruthy();
    expect(capturedBody?.description).toBe("Almoço Cartão");
  });

  it("TransacaoTabela mascara valores quando Modo Privacidade está ativo", async () => {
    window.localStorage.setItem("fin_privacy_mode", "true");

    renderWithProviders(
      <FormNewProvider>
        <TransacaoTabela />
      </FormNewProvider>,
      {
        preloadedState: {
          transactions: {
            periodoSelecionado: {
              items: [
                {
                  id: "tx-priv-1",
                  titulo: "Supermercado",
                  valor: 420.5,
                  categoriaId: "cat-1",
                  dataMovimentacao: "2026-12-10T00:00:00Z",
                  isRecurring: false,
                  type: 1,
                  status: 1,
                },
              ],
              loading: false,
              error: null,
              status: "succeeded",
              startDate: "2026-12-01",
              endDate: "2026-12-31",
              mesReferencia: "2026-12-01",
            },
            periodoComparativo: {
              items: [],
              loading: false,
              error: null,
              status: "idle",
              qtdMeses: 6,
            },
            itemById: { status: "idle", error: null, item: null },
            getSaldoTotal: 1000,
            balanceSummary: null,
            loadingGetSaldoTotal: false,
            statusSaldoTotal: "succeeded",
            errorSaldoTotal: null,
            loadingDelete: false,
            errorDelete: null,
            successDelete: null,
            createTrancacao: { status: "idle", error: null, success: null },
            updateTransacao: { status: "idle", error: null, success: null },
          },
        },
      },
    );

    expect(screen.queryByText(/420,50/)).not.toBeInTheDocument();
    expect(screen.getByText("R$ •••••")).toBeInTheDocument();

    window.localStorage.removeItem("fin_privacy_mode");
  });
});
