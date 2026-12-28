import { describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CardsPage from "../../src/pages/CardsPage";
import Header from "../../src/components/Header";
import TransacaoPage from "../../src/pages/TransacaoPage";
import CardCategories from "../../src/components/CardCategories";
import { initialState as transactionsInitialState } from "../../src/Store/reducers/transactions";
import { tiposCard } from "../../src/Utils";
import { Tabs } from "../../src/Utils/Enums/Tabs";
import { renderWithProviders } from "../helpers/renderWithProviders";

describe("Fase 1 — Cartões de Crédito, Faturas, Assinaturas e Modo Privacidade", () => {
  it("renderiza cartões com melhor dia de compra, fatura atual e permite pagar fatura", async () => {
    const user = userEvent.setup();
    renderWithProviders(<CardsPage />);

    expect(await screen.findByText("Nubank")).toBeInTheDocument();
    expect(screen.getByText(/Melhor dia: 11/i)).toBeInTheDocument();
    expect(
      (await screen.findAllByText("Monitor 4K (1/3)")).length,
    ).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: /Pagar fatura/i }));
    await user.click(
      screen.getByRole("button", { name: /Confirmar pagamento/i }),
    );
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

  it("permite pagar fatura com data customizada, editar pagamento e cancelar pagamento", async () => {
    const user = userEvent.setup();
    renderWithProviders(<CardsPage />);

    expect(
      (await screen.findAllByText("Monitor 4K (1/3)")).length,
    ).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: /Pagar fatura/i }));

    const dateInput = screen.getByLabelText(/Data do pagamento/i);
    fireEvent.change(dateInput, { target: { value: "2026-12-15" } });

    await user.click(
      screen.getByRole("button", { name: /Confirmar pagamento/i }),
    );

    expect(await screen.findByText(/Pagamentos registrados/i)).toBeInTheDocument();
    expect(screen.getByText(/Pago em 15\/12\/2026/i)).toBeInTheDocument();

    // Editar pagamento (valor parcial + nova data)
    await user.click(screen.getByRole("button", { name: /Editar pagamento/i }));
    const editAmountInput = screen.getByLabelText(/Valor \(R\$\)/i);
    await user.clear(editAmountInput);
    await user.type(editAmountInput, "150");
    const editDateInput = screen.getByLabelText(/^Data do pagamento$/i);
    fireEvent.change(editDateInput, { target: { value: "2026-12-18" } });
    await user.click(screen.getByRole("button", { name: /Salvar pagamento/i }));

    expect(await screen.findByText(/Pago em 18\/12\/2026/i)).toBeInTheDocument();
    expect(screen.getByText("Paga parcialmente")).toBeInTheDocument();

    // Cancelar pagamento com confirmação inline
    await user.click(screen.getByRole("button", { name: /Cancelar pagamento/i }));
    await user.click(screen.getByRole("button", { name: /Confirmar cancelamento/i }));

    await waitFor(() => {
      expect(screen.queryByText(/Pagamentos registrados/i)).not.toBeInTheDocument();
      expect(screen.getByText("Aberta")).toBeInTheDocument();
    });
  });

  it("CardCategories ignora InvoiceSettlement/Transfer/Cancelled e abate Refund nas despesas", () => {
    renderWithProviders(<CardCategories type={tiposCard.despesa} />, {
      preloadedState: {
        transactions: {
          ...transactionsInitialState,
          periodoSelecionado: {
            items: [
              {
                id: "t1",
                titulo: "Compra cartão",
                valor: 400,
                categoriaId: "cat-1",
                dataMovimentacao: "2026-12-01T12:00:00Z",
                isRecurring: false,
                type: 1,
                nature: 1,
                status: 1,
              },
              {
                id: "t2",
                titulo: "Pagamento Fatura Nubank (2026-11)",
                valor: 400,
                categoriaId: "cat-1",
                dataMovimentacao: "2026-12-07T12:00:00Z",
                isRecurring: false,
                type: 1,
                nature: 3, // InvoiceSettlement -> ignorado
                status: 1,
              },
              {
                id: "t3",
                titulo: "Estorno parcial",
                valor: 50,
                categoriaId: "cat-1",
                dataMovimentacao: "2026-12-10T12:00:00Z",
                isRecurring: false,
                type: 1,
                nature: 5, // Refund -> abate 50
                status: 1,
              },
              {
                id: "t4",
                titulo: "Despesa cancelada",
                valor: 200,
                categoriaId: "cat-1",
                dataMovimentacao: "2026-12-11T12:00:00Z",
                isRecurring: false,
                type: 1,
                nature: 1,
                status: 2, // Cancelled -> ignorado
              },
            ],
            loading: false,
            error: null,
            status: "succeeded",
            startDate: "2026-12-01",
            endDate: "2026-12-31",
            mesReferencia: "2026-12-01",
          },
        } as never,
      },
    });

    // Esperado: 400 - 50 = 350,00
    expect(screen.getByText(/350,00/)).toBeInTheDocument();
  });
});
