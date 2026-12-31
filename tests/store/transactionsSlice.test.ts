import { describe, expect, it } from "vitest";
import { waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import {
  API_URL,
  createMockToken,
  dataMesFuturo,
  dataMesPassado,
  dataNoMesAtual,
  mockTransacoes,
} from "../mocks/fixtures";
import { createTestStore } from "../helpers/renderWithProviders";
import { authStorage } from "../../src/Services/authStorage";
import {
  createTransaction,
  deleteTransactions,
  fetchSaldoTotal,
  fetchTransactionsPeriod,
  fetchTransactionsPeriodoComparativo,
  updateTransaction,
} from "../../src/Store/reducers/transactions";
import { logout } from "../../src/Store/reducers/auth";
import { TransactionType } from "../../src/Utils/Enums/Transacao";
import {
  extrairDataISO,
  formatarDataISO,
  primeiroDiaMes,
  ultimoDiaMesAtual,
} from "../../src/Utils/Datas";

const startAtual = formatarDataISO(primeiroDiaMes());
const endAtual = formatarDataISO(ultimoDiaMesAtual());

const setupAuthenticatedStore = async () => {
  authStorage.save(createMockToken("tx"));
  const store = createTestStore({
    auth: {
      login: { loading: false, error: null },
      register: { loading: false, error: null, success: null },
      forgot: { loading: false, error: null, success: null },
      reset: { loading: false, error: null, success: null },
      isAuthenticated: true,
      user: { id: "user-1", name: "Jovanne" },
    },
  });

  await store.dispatch(
    fetchTransactionsPeriod({ startDate: startAtual, endDate: endAtual }),
  );
  await store.dispatch(fetchSaldoTotal());
  await store.dispatch(fetchTransactionsPeriodoComparativo(6));

  return store;
};

describe("transactionsSlice — Saldo Atual, Período Ativo, Recorrências e Comparativo (Domínio 2)", () => {
  it("2.1: criar transação em mês futuro não entra na tabela aberta nem altera saldo atual otimisticamente", async () => {
    const store = await setupAuthenticatedStore();
    let saldoChamado = 0;
    let comparativoChamadoCom = "";

    server.use(
      http.get(`${API_URL}/api/transactions/balance`, () => {
        saldoChamado += 1;
        return HttpResponse.json({ success: true, data: 3950 });
      }),
      http.get(`${API_URL}/api/transactions/monthly-summary`, ({ request }) => {
        comparativoChamadoCom = new URL(request.url).searchParams.get("startDate") ?? "";
        return HttpResponse.json({ success: true, data: [] });
      }),
    );

    const qtdAntes = store.getState().transactions.periodoSelecionado.items.length;

    await store.dispatch(
      createTransaction({
        type: TransactionType.Despesa,
        description: "Passagem Futura",
        amount: 600,
        categoryId: "cat-desp-1",
        transactionDate: extrairDataISO(dataMesFuturo),
      }),
    );

    expect(store.getState().transactions.periodoSelecionado.items).toHaveLength(qtdAntes);
    expect(store.getState().transactions.getSaldoTotal).toBe(3950);
    await waitFor(() => {
      expect(saldoChamado).toBeGreaterThanOrEqual(1);
      expect(comparativoChamadoCom).not.toBe("");
    });
    expect(store.getState().transactions.periodoComparativo.qtdMeses).toBe(6);
  });

  it("2.1: criar transação em mês passado não polui tabela do mês atual mas atualiza saldo atual", async () => {
    const store = await setupAuthenticatedStore();
    server.use(
      http.get(`${API_URL}/api/transactions/balance`, () =>
        HttpResponse.json({ success: true, data: 4250 }),
      ),
    );

    const qtdAntes = store.getState().transactions.periodoSelecionado.items.length;

    await store.dispatch(
      createTransaction({
        type: TransactionType.Renda,
        description: "Freela Passado",
        amount: 300,
        categoryId: "cat-rec-1",
        transactionDate: extrairDataISO(dataMesPassado),
      }),
    );

    expect(store.getState().transactions.periodoSelecionado.items).toHaveLength(qtdAntes);
    expect(store.getState().transactions.getSaldoTotal).toBe(4250);
  });

  it("2.2: editar valor e mover transação para mês futuro atualiza saldo e remove da tabela aberta", async () => {
    const store = await setupAuthenticatedStore();
    server.use(
      http.get(`${API_URL}/api/transactions/balance`, () =>
        HttpResponse.json({ success: true, data: 4200 }),
      ),
    );

    const alvo = mockTransacoes[0];
    await store.dispatch(
      updateTransaction({
        id: alvo.id!,
        type: alvo.type!,
        title: alvo.title,
        amount: alvo.amount,
        categoryId: alvo.categoryId,
        transactionDate: dataMesFuturo,
      }),
    );

    const idsRestantes = store
      .getState()
      .transactions.periodoSelecionado.items.map((t) => t.id);
    expect(idsRestantes).not.toContain(alvo.id);
    expect(store.getState().transactions.getSaldoTotal).toBe(4200);
  });

  it("2.3 & 2.4: exclusão de transação parcelada dispara revalidação silenciosa sem piscar loading", async () => {
    const store = await setupAuthenticatedStore();
    let periodoRevalidado = 0;

    server.use(
      http.get(`${API_URL}/api/transactions/period`, () => {
        periodoRevalidado += 1;
        return HttpResponse.json({
          success: true,
          data: mockTransacoes.filter((t) => t.id !== "tx-3"),
        });
      }),
      http.get(`${API_URL}/api/transactions/balance`, () =>
        HttpResponse.json({ success: true, data: 4750 }),
      ),
    );

    await store.dispatch(deleteTransactions("tx-3"));

    await waitFor(() => {
      expect(periodoRevalidado).toBeGreaterThanOrEqual(1);
    });
    expect(store.getState().transactions.periodoSelecionado.status).toBe("succeeded");
    expect(store.getState().transactions.periodoComparativo.status).toBe("succeeded");
    expect(
      store.getState().transactions.periodoSelecionado.items.some((t) => t.id === "tx-3"),
    ).toBe(false);
  });

  it("2.5 & logout: saldo 0 conclui statusSaldoTotal='succeeded' e logout reseta o slice", async () => {
    authStorage.save(createMockToken("s0"));
    const store = createTestStore();

    server.use(
      http.get(`${API_URL}/api/transactions/balance`, () =>
        HttpResponse.json({ success: true, data: 0 }),
      ),
    );

    await store.dispatch(fetchSaldoTotal());
    expect(store.getState().transactions.getSaldoTotal).toBe(0);
    expect(store.getState().transactions.statusSaldoTotal).toBe("succeeded");

    store.dispatch(logout());
    expect(store.getState().transactions.getSaldoTotal).toBeNull();
    expect(store.getState().transactions.statusSaldoTotal).toBe("idle");
    expect(store.getState().transactions.periodoSelecionado.items).toEqual([]);
  });

  it("criação no mês atual insere imediatamente na tabela aberta", async () => {
    const store = await setupAuthenticatedStore();
    const qtdAntes = store.getState().transactions.periodoSelecionado.items.length;

    await store.dispatch(
      createTransaction({
        type: TransactionType.Despesa,
        description: "Padaria",
        amount: 35,
        categoryId: "cat-desp-1",
        transactionDate: extrairDataISO(dataNoMesAtual),
      }),
    );

    expect(store.getState().transactions.periodoSelecionado.items).toHaveLength(
      qtdAntes + 1,
    );
  });
});
