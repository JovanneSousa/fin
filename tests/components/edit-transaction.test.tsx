import { describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import {
  API_URL,
  createMockToken,
  mockCategorias,
  mockTransacoes,
} from "../mocks/fixtures";
import { renderWithProviders } from "../helpers/renderWithProviders";
import { authStorage } from "../../src/Services/authStorage";
import EditTransaction from "../../src/components/FormNew/EditTransaction";
import {
  initialState as txInitialState,
  type Transacao,
} from "../../src/Store/reducers/transactions";
import { initialState as catInitialState } from "../../src/Store/reducers/categories";
import { TransactionType } from "../../src/Utils/Enums/Transacao";

const buildPreloadedState = (selected: Transacao) => ({
  transactions: {
    ...txInitialState,
    itemById: {
      status: "succeeded" as const,
      error: null,
      item: selected,
    },
    periodoSelecionado: {
      ...txInitialState.periodoSelecionado,
      items: [selected],
      status: "succeeded" as const,
    },
  },
  categories: {
    ...catInitialState,
    items: {
      despesa: mockCategorias.filter((c) => c.type === TransactionType.Despesa),
      receita: mockCategorias.filter((c) => c.type === TransactionType.Renda),
      status: "succeeded" as const,
      error: null,
    },
  },
});

describe("EditTransaction — Hotfix de edição de despesas e receitas", () => {
  it("clicar em Editar habilita os campos sem disparar PUT imediatamente e Salvar envia os dados alterados", async () => {
    authStorage.save(createMockToken("edit-tx-1"));
    const user = userEvent.setup();
    const putPayloads: Transacao[] = [];

    server.use(
      http.put(`${API_URL}/api/transacoes/:id`, async ({ request }) => {
        const body = (await request.json()) as Transacao;
        putPayloads.push(body);
        return HttpResponse.json({
          success: true,
          data: {
            ...body,
            dataMovimentacao: `${body.dataMovimentacao}T00:00:00Z`,
          },
        });
      }),
    );

    const despesa = mockTransacoes[0];
    const { store } = renderWithProviders(
      <EditTransaction onClose={vi.fn()} />,
      { preloadedState: buildPreloadedState(despesa) },
    );

    // Abre em modo leitura
    expect(screen.getByText(despesa.titulo)).toBeInTheDocument();
    expect(screen.getByLabelText("Valor")).toBeDisabled();
    expect(screen.getByLabelText("Categoria")).toBeDisabled();
    expect(screen.getByLabelText("Data")).toBeDisabled();

    // Clicar em Editar NÃO deve disparar PUT
    await user.click(screen.getByRole("button", { name: "Editar" }));
    expect(putPayloads).toHaveLength(0);

    // Campos devem estar editáveis e botão alterado para Salvar
    const descInput = screen.getByLabelText("Descrição");
    const valorInput = screen.getByLabelText("Valor");
    const catSelect = screen.getByLabelText("Categoria");
    const dataInput = screen.getByLabelText("Data");

    expect(descInput).toBeEnabled();
    expect(valorInput).toBeEnabled();
    expect(catSelect).toBeEnabled();
    expect(dataInput).toBeEnabled();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();

    // Edita os campos
    await user.clear(descInput);
    await user.type(descInput, "Supermercado Atualizado");
    await user.clear(valorInput);
    await user.type(valorInput, "315,50");
    await user.selectOptions(catSelect, "cat-desp-2");

    // Salva
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(putPayloads).toHaveLength(1);
    });

    expect(putPayloads[0]).toMatchObject({
      id: despesa.id,
      type: TransactionType.Despesa,
      titulo: "Supermercado Atualizado",
      valor: 315.5,
      categoriaId: "cat-desp-2",
    });

    // Após salvar, volta ao modo leitura já exibindo os dados atualizados
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Editar" })).toBeInTheDocument();
      expect(screen.getByText("Supermercado Atualizado")).toBeInTheDocument();
      expect(screen.getByLabelText("Valor")).toBeDisabled();
      expect(screen.getByLabelText("Valor")).toHaveValue("315.5");
    });

    expect(store.getState().transactions.itemById.item?.titulo).toBe(
      "Supermercado Atualizado",
    );
  });

  it("clicar em Cancelar restaura os valores originais e sai do modo edição sem enviar PUT", async () => {
    authStorage.save(createMockToken("edit-tx-cancel"));
    const user = userEvent.setup();
    let putCount = 0;

    server.use(
      http.put(`${API_URL}/api/transacoes/:id`, () => {
        putCount += 1;
        return HttpResponse.json({ success: true, data: mockTransacoes[1] });
      }),
    );

    const receita = mockTransacoes[1];
    renderWithProviders(<EditTransaction onClose={vi.fn()} />, {
      preloadedState: buildPreloadedState(receita),
    });

    await user.click(screen.getByRole("button", { name: "Editar" }));

    const valorInput = screen.getByLabelText("Valor");
    await user.clear(valorInput);
    await user.type(valorInput, "9999");
    expect(valorInput).toHaveValue("9999");

    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(putCount).toBe(0);
    expect(screen.getByRole("button", { name: "Editar" })).toBeInTheDocument();
    expect(screen.getByLabelText("Valor")).toBeDisabled();
    expect(screen.getByLabelText("Valor")).toHaveValue(String(receita.valor));
  });

  it("despesa parcelada exibe campo Quantidade de parcelas com classe open e permite editar", async () => {
    authStorage.save(createMockToken("edit-tx-parc"));
    const user = userEvent.setup();
    const putPayloads: Transacao[] = [];

    server.use(
      http.put(`${API_URL}/api/transacoes/:id`, async ({ request }) => {
        const body = (await request.json()) as Transacao;
        putPayloads.push(body);
        return HttpResponse.json({
          success: true,
          data: {
            ...body,
            dataMovimentacao: `${body.dataMovimentacao}T00:00:00Z`,
          },
        });
      }),
    );

    const despesaParcelada: Transacao = {
      ...mockTransacoes[2],
      isRecurring: true,
      parcelas: 3,
    };

    renderWithProviders(<EditTransaction onClose={vi.fn()} />, {
      preloadedState: buildPreloadedState(despesaParcelada),
    });

    const parcelasInput = screen.getByLabelText("Quantidade de parcelas");
    expect(parcelasInput.closest(".parcelas")).toHaveClass("open");
    expect(parcelasInput.closest(".container-check")).toHaveClass("open");
    expect(parcelasInput).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Editar" }));
    expect(parcelasInput).toBeEnabled();

    await user.clear(parcelasInput);
    await user.type(parcelasInput, "6");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(putPayloads).toHaveLength(1);
    });
    expect(putPayloads[0].parcelas).toBe(6);
  });
});
