import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import api from "../../Services/api";
import type { Category, ErrorResponse } from "./categories";
import axios from "axios";
import {
  afetaSaldoAtual,
  estaNoPeriodo,
  formatarDataISO,
  primeiroDiaMes,
  subtraiMeses,
  ultimoDiaMesAtual,
} from "../../Utils/Datas";
import { logarUsuario, logout } from "./auth";
import { TransactionType } from "../../Utils/Enums/Transacao";

export interface TransactionFilter {
  startDate: string;
  endDate: string;
  silent?: boolean;
}

export type ComparativoParams =
  | number
  | {
      qtdMeses: number;
      silent?: boolean;
    };

export type ResponsePayload<T> = {
  success: boolean | null;
  data: T;
};

export type BalanceSummary = {
  realBalance: number;
  projectedBalance: number;
  pendingIncome: number;
  pendingExpense: number;
};

export type Transacao = {
  id?: string;
  title: string;
  amount: number;
  categoryId: string;
  transactionDate: string;
  type?: TransactionType;
  category?: Category;
  installments?: number | null;
  currentInstallment?: number | null;
  installmentPlanId?: string | null;
  recurrenceRuleId?: string | null;
  status?: number;
  nature?: number;
  walletId?: string | null;
  creditCardId?: string | null;
  creditCardName?: string | null;
  invoiceId?: string | null;
  relatedTransactionId?: string | null;
};

export type CreateTransactionRequest = {
  type: TransactionType;
  description: string;
  amount: number;
  categoryId: string;
  transactionDate: string;
  walletId?: string | null;
  creditCardId?: string | null;
  status?: number;
};

export type UpdateTransactionRequest = {
  id: string;
  type: TransactionType;
  title: string;
  amount: number;
  categoryId: string;
  transactionDate: string;
  walletId?: string | null;
};

export type CreateRefundPayload = {
  relatedTransactionId: string;
  amount: number;
  refundDate: string;
  description?: string;
};

export type SaldoMes = {
  month: string;
  income: number;
  expense: number;
};

interface TransactionState {
  periodoSelecionado: {
    items: Transacao[];
    loading: boolean;
    error: string | null;
    status: "idle" | "loading" | "succeeded" | "failed";
    startDate: string | null;
    endDate: string | null;
    mesReferencia: string;
  };

  periodoComparativo: {
    items: SaldoMes[];
    loading: boolean;
    error: string | null;
    status: "idle" | "loading" | "succeeded" | "failed";
    qtdMeses: number;
  };

  itemById: {
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
    item: Transacao | null;
  };

  getSaldoTotal: number | null;
  balanceSummary: BalanceSummary | null;
  loadingGetSaldoTotal: boolean;
  statusSaldoTotal: "idle" | "loading" | "succeeded" | "failed";
  errorSaldoTotal: string | null;

  createTrancacao: {
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
    success: string | null;
  };

  loadingDelete: boolean;
  errorDelete: string | null;
  successDelete: string | null;

  updateTransacao: {
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
    success: string | null;
  };
}

export const initialState: TransactionState = {
  periodoSelecionado: {
    items: [],
    loading: false,
    error: null,
    status: "idle",
    startDate: null,
    endDate: null,
    mesReferencia: formatarDataISO(primeiroDiaMes()),
  },

  periodoComparativo: {
    items: [],
    loading: false,
    error: null,
    status: "idle",
    qtdMeses: 3,
  },

  createTrancacao: {
    status: "idle",
    error: null,
    success: null,
  },

  updateTransacao: {
    status: "idle",
    error: null,
    success: null,
  },

  getSaldoTotal: null,
  balanceSummary: null,
  loadingGetSaldoTotal: false,
  statusSaldoTotal: "idle",
  errorSaldoTotal: null,

  itemById: {
    status: "idle",
    error: null,
    item: null,
  },

  loadingDelete: false,
  errorDelete: null,
  successDelete: null,
};

type TransactionsRootState = {
  transactions: TransactionState;
};

const envolveRecorrencia = (
  transacao?: Pick<Transacao, "recurrenceRuleId" | "installmentPlanId" | "installments"> | null,
): boolean =>
  Boolean(
    transacao?.recurrenceRuleId ||
      transacao?.installmentPlanId ||
      (transacao?.installments && transacao.installments > 1),
  );

const impactoNoSaldo = (transacao: Pick<Transacao, "type" | "amount">): number =>
  transacao.type === TransactionType.Renda ? transacao.amount : -transacao.amount;

const extrairComparativoParams = (params: ComparativoParams) =>
  typeof params === "number"
    ? { qtdMeses: params, silent: false }
    : { qtdMeses: params.qtdMeses, silent: Boolean(params.silent) };

export const fetchSaldoTotal = createAsyncThunk<
  ResponsePayload<number>,
  void,
  { rejectValue: string }
>("saldoTotal/fetch", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get(`api/transactions/balance`);

    return response.data;
  } catch (e: unknown) {
    if (axios.isAxiosError<ErrorResponse>(e)) {
      const data = e.response?.data.errors[0];
      if (data) return rejectWithValue(data);
    }
    return rejectWithValue("Houve um erro desconhecido!");
  }
});

export const fetchTransactionsPeriod = createAsyncThunk<
  ResponsePayload<Transacao[]>,
  TransactionFilter,
  { rejectValue: string }
>(
  "transactionsPeriod/fetch",
  async ({ startDate, endDate }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `api/transactions/period?startDate=${startDate}&endDate=${endDate}`,
      );

      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError<ErrorResponse>(err)) {
        const data = err.response?.data.errors[0];
        if (data) return rejectWithValue(data);
      }
      return rejectWithValue(
        "Erro ao carregar transações, recarregue a página!",
      );
    }
  },
);

export const fetchTransactionsPeriodoComparativo = createAsyncThunk<
  ResponsePayload<SaldoMes[]>,
  ComparativoParams,
  { rejectValue: string }
>("transactions/periodoComparativo", async (params, { rejectWithValue }) => {
  try {
    const { qtdMeses } = extrairComparativoParams(params);

    const fim = ultimoDiaMesAtual();
    const endDate = formatarDataISO(fim);
    const startDate = formatarDataISO(subtraiMeses(fim, qtdMeses));

    const response = await api.get(
      `api/transactions/monthly-summary?startDate=${startDate}&endDate=${endDate}`,
    );

    return response.data;
  } catch {
    return rejectWithValue("Erro ao carregar período comparativo");
  }
});

export const createTransaction = createAsyncThunk<
  ResponsePayload<Transacao>,
  CreateTransactionRequest,
  { rejectValue: string; state: TransactionsRootState }
>(
  "transactions/create",
  async (transaction, { dispatch, getState, rejectWithValue }) => {
    try {
      const response = await api.post("api/transactions", transaction);

      const { periodoSelecionado, periodoComparativo } =
        getState().transactions;

      void dispatch(fetchSaldoTotal());
      void dispatch(fetchBalanceSummary());
      void dispatch(
        fetchTransactionsPeriodoComparativo({
          qtdMeses: periodoComparativo.qtdMeses,
          silent: true,
        }),
      );

      if (
        envolveRecorrencia(response.data?.data) &&
        periodoSelecionado.startDate &&
        periodoSelecionado.endDate
      ) {
        void dispatch(
          fetchTransactionsPeriod({
            startDate: periodoSelecionado.startDate,
            endDate: periodoSelecionado.endDate,
            silent: true,
          }),
        );
      }

      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError<ErrorResponse>(err)) {
        const data = err.response?.data.errors[0];
        if (data) return rejectWithValue(data);
      }
      return rejectWithValue("Erro inesperado ao criar transação");
    }
  },
);

export const updateTransaction = createAsyncThunk<
  ResponsePayload<Transacao>,
  UpdateTransactionRequest,
  { rejectValue: string; state: TransactionsRootState }
>(
  "transactions/update",
  async (transaction, { dispatch, getState, rejectWithValue }) => {
    try {
      const { periodoSelecionado, periodoComparativo, itemById } =
        getState().transactions;
      const anterior =
        periodoSelecionado.items.find((t) => t.id === transaction.id) ??
        (itemById.item?.id === transaction.id ? itemById.item : null);

      const response = await api.put(
        `api/transactions/${transaction.id}`,
        transaction,
      );

      void dispatch(fetchSaldoTotal());
      void dispatch(fetchBalanceSummary());
      void dispatch(
        fetchTransactionsPeriodoComparativo({
          qtdMeses: periodoComparativo.qtdMeses,
          silent: true,
        }),
      );

      if (
        (envolveRecorrencia(anterior) ||
          envolveRecorrencia(response.data?.data)) &&
        periodoSelecionado.startDate &&
        periodoSelecionado.endDate
      ) {
        void dispatch(
          fetchTransactionsPeriod({
            startDate: periodoSelecionado.startDate,
            endDate: periodoSelecionado.endDate,
            silent: true,
          }),
        );
      }

      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError<ErrorResponse>(err)) {
        const data = err.response?.data.errors[0];
        if (data) return rejectWithValue(data);
      }
      return rejectWithValue("Erro ao atualizar transação");
    }
  },
);

export const getTransacao = createAsyncThunk<
  ResponsePayload<Transacao>,
  string,
  { rejectValue: string }
>("transaction/fetch", async (id, { rejectWithValue }) => {
  try {
    const response = await api.get(`api/transactions/${id}`);
    return response.data;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const data = err.response?.data.errors[0];
      if (data) return rejectWithValue(data);
    }
    return rejectWithValue("Erro ao buscar transação");
  }
});

export const deleteTransactions = createAsyncThunk<
  string,
  string,
  { rejectValue: string; state: TransactionsRootState }
>("transactions/delete", async (id, { dispatch, getState, rejectWithValue }) => {
  try {
    const { periodoSelecionado, periodoComparativo } = getState().transactions;
    const alvo = periodoSelecionado.items.find((item) => item.id === id);

    await api.delete(`api/transactions/${id}`);

    void dispatch(fetchSaldoTotal());
    void dispatch(
      fetchTransactionsPeriodoComparativo({
        qtdMeses: periodoComparativo.qtdMeses,
        silent: true,
      }),
    );

    if (
      envolveRecorrencia(alvo) &&
      periodoSelecionado.startDate &&
      periodoSelecionado.endDate
    ) {
      void dispatch(
        fetchTransactionsPeriod({
          startDate: periodoSelecionado.startDate,
          endDate: periodoSelecionado.endDate,
          silent: true,
        }),
      );
    }

    return id;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const data = err.response?.data.errors[0];
      if (data) return rejectWithValue(data);
    }
    return rejectWithValue("Erro ao deletar transações");
  }
});

export const fetchBalanceSummary = createAsyncThunk<
  BalanceSummary,
  void,
  { rejectValue: string }
>("transactions/fetchBalanceSummary", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<ResponsePayload<BalanceSummary>>(
      "api/transactions/balance-summary",
    );
    return response.data.data;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const data = err.response?.data.errors?.[0];
      if (data) return rejectWithValue(data);
    }
    return rejectWithValue("Erro ao buscar resumo de saldo");
  }
});

export const settleTransaction = createAsyncThunk<
  Transacao,
  string,
  { rejectValue: string; state: TransactionsRootState }
>("transactions/settle", async (id, { dispatch, getState, rejectWithValue }) => {
  try {
    const response = await api.patch<ResponsePayload<Transacao>>(
      `api/transactions/${id}/settle`,
    );
    const { periodoComparativo } = getState().transactions;
    void dispatch(fetchSaldoTotal());
    void dispatch(fetchBalanceSummary());
    void dispatch(
      fetchTransactionsPeriodoComparativo({
        qtdMeses: periodoComparativo.qtdMeses,
        silent: true,
      }),
    );
    return response.data.data;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const data = err.response?.data.errors?.[0];
      if (data) return rejectWithValue(data);
    }
    return rejectWithValue("Erro ao dar baixa na transação");
  }
});

export const createRefund = createAsyncThunk<
  Transacao,
  CreateRefundPayload,
  { rejectValue: string; state: TransactionsRootState }
>("transactions/createRefund", async (payload, { dispatch, getState, rejectWithValue }) => {
  try {
    const response = await api.post<ResponsePayload<Transacao>>(
      "api/transactions/refund",
      payload,
    );
    const { periodoComparativo } = getState().transactions;
    void dispatch(fetchSaldoTotal());
    void dispatch(fetchBalanceSummary());
    void dispatch(
      fetchTransactionsPeriodoComparativo({
        qtdMeses: periodoComparativo.qtdMeses,
        silent: true,
      }),
    );
    return response.data.data;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const data = err.response?.data.errors?.[0];
      if (data) return rejectWithValue(data);
    }
    return rejectWithValue("Erro ao registrar estorno");
  }
});

const transactionSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {
    limpaUpdateError(state) {
      state.updateTransacao = initialState.updateTransacao;
    },
    limpaCreateError(state) {
      state.createTrancacao = initialState.createTrancacao;
    },
    limpaGetPeriodoSelecionado(state) {
      state.periodoSelecionado = initialState.periodoSelecionado;
    },
    setMesReferencia(state, action: PayloadAction<string>) {
      state.periodoSelecionado.mesReferencia = action.payload;
    },
    limpaPeriodoComparativo(state) {
      state.periodoComparativo = initialState.periodoComparativo;
    },
    clearError(state) {
      state.createTrancacao.error = null;
      state.periodoSelecionado.error = null;
      state.periodoComparativo.error = null;
      state.errorDelete = null;
      state.updateTransacao.error = null;
    },
    clearSuccess(state) {
      state.createTrancacao.status = "idle";
      state.periodoSelecionado.status = "idle";
      state.periodoComparativo.status = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logarUsuario.fulfilled, () => initialState)
      .addCase(logout, () => initialState)
      .addCase(createTransaction.pending, (state) => {
        state.createTrancacao.status = "loading";
        state.createTrancacao.error = null;
      })
      .addCase(createTransaction.fulfilled, (state, action) => {
        const novaTransacao = action.payload.data;
        state.createTrancacao.status = "succeeded";
        state.createTrancacao.success = "Transação criada com sucesso";

        if (
          estaNoPeriodo(
            novaTransacao.transactionDate,
            state.periodoSelecionado.startDate,
            state.periodoSelecionado.endDate,
          )
        ) {
          state.periodoSelecionado.items.push(novaTransacao);
        }

        if (
          state.getSaldoTotal !== null &&
          !envolveRecorrencia(novaTransacao) &&
          !novaTransacao.invoiceId &&
          novaTransacao.status !== 0 &&
          afetaSaldoAtual(novaTransacao.transactionDate)
        ) {
          state.getSaldoTotal += impactoNoSaldo(novaTransacao);
        }
      })
      .addCase(createTransaction.rejected, (state, action) => {
        state.createTrancacao.status = "failed";
        state.createTrancacao.error =
          action.payload || "Erro ao criar transação";
      })

      .addCase(updateTransaction.pending, (state) => {
        state.updateTransacao.status = "loading";
        state.updateTransacao.error = null;
      })
      .addCase(updateTransaction.fulfilled, (state, action) => {
        const atualizada = action.payload.data;
        const anterior =
          state.periodoSelecionado.items.find((t) => t.id === atualizada.id) ??
          (state.itemById.item?.id === atualizada.id
            ? state.itemById.item
            : undefined);

        state.updateTransacao.status = "succeeded";
        state.updateTransacao.success = "Transação atualizada com sucesso";

        if (state.itemById.item?.id === atualizada.id) {
          state.itemById.item = atualizada;
        }

        const pertenceAoPeriodo = estaNoPeriodo(
          atualizada.transactionDate,
          state.periodoSelecionado.startDate,
          state.periodoSelecionado.endDate,
        );

        if (pertenceAoPeriodo) {
          const existeNaLista = state.periodoSelecionado.items.some(
            (t) => t.id === atualizada.id,
          );
          state.periodoSelecionado.items = existeNaLista
            ? state.periodoSelecionado.items.map((t) =>
                t.id === atualizada.id ? atualizada : t,
              )
            : [...state.periodoSelecionado.items, atualizada];
        } else {
          state.periodoSelecionado.items =
            state.periodoSelecionado.items.filter(
              (t) => t.id !== atualizada.id,
            );
        }

        if (
          state.getSaldoTotal !== null &&
          anterior &&
          !envolveRecorrencia(anterior) &&
          !envolveRecorrencia(atualizada)
        ) {
          if (
            !anterior.invoiceId &&
            anterior.status !== 0 &&
            afetaSaldoAtual(anterior.transactionDate)
          ) {
            state.getSaldoTotal -= impactoNoSaldo(anterior);
          }
          if (
            !atualizada.invoiceId &&
            atualizada.status !== 0 &&
            afetaSaldoAtual(atualizada.transactionDate)
          ) {
            state.getSaldoTotal += impactoNoSaldo(atualizada);
          }
        }
      })
      .addCase(updateTransaction.rejected, (state, action) => {
        state.updateTransacao.status = "failed";
        state.updateTransacao.error =
          action.payload || "Erro ao atualizar transação";
      })

      .addCase(fetchSaldoTotal.pending, (state) => {
        state.loadingGetSaldoTotal = true;
        state.errorSaldoTotal = null;
        if (state.getSaldoTotal === null) {
          state.statusSaldoTotal = "loading";
        }
      })
      .addCase(fetchSaldoTotal.fulfilled, (state, action) => {
        state.loadingGetSaldoTotal = false;
        state.statusSaldoTotal = "succeeded";
        state.getSaldoTotal = action.payload.data;
      })
      .addCase(fetchSaldoTotal.rejected, (state, action) => {
        state.loadingGetSaldoTotal = false;
        state.statusSaldoTotal = "failed";
        state.errorSaldoTotal =
          action.payload || "Erro ao carregar saldo atual";
      })

      .addCase(fetchTransactionsPeriod.pending, (state, action) => {
        const isSilentRefresh =
          Boolean(action.meta.arg.silent) &&
          state.periodoSelecionado.status === "succeeded";

        state.periodoSelecionado.error = null;
        state.periodoSelecionado.startDate = action.meta.arg.startDate;
        state.periodoSelecionado.endDate = action.meta.arg.endDate;
        state.periodoSelecionado.mesReferencia = action.meta.arg.startDate;

        if (!isSilentRefresh) {
          state.periodoSelecionado.loading = true;
          state.periodoSelecionado.status = "loading";
        }
      })
      .addCase(fetchTransactionsPeriod.fulfilled, (state, action) => {
        state.periodoSelecionado.loading = false;
        state.periodoSelecionado.items = action.payload.data;
        state.periodoSelecionado.status = "succeeded";
      })
      .addCase(fetchTransactionsPeriod.rejected, (state, action) => {
        state.periodoSelecionado.loading = false;
        state.periodoSelecionado.error =
          action.payload || "Erro ao carregar transações, recarregue a página!";
        state.periodoSelecionado.status = "failed";
      })

      .addCase(fetchTransactionsPeriodoComparativo.pending, (state, action) => {
        const { qtdMeses, silent } = extrairComparativoParams(action.meta.arg);
        const isSilentRefresh =
          silent && state.periodoComparativo.status === "succeeded";

        state.periodoComparativo.qtdMeses = qtdMeses;
        state.periodoComparativo.error = null;

        if (!isSilentRefresh) {
          state.periodoComparativo.loading = true;
          state.periodoComparativo.status = "loading";
        }
      })
      .addCase(
        fetchTransactionsPeriodoComparativo.rejected,
        (state, action) => {
          state.periodoComparativo.error =
            action.payload || "Erro ao carregar periodo!";
          state.periodoComparativo.loading = false;
          state.periodoComparativo.status = "failed";
        },
      )
      .addCase(
        fetchTransactionsPeriodoComparativo.fulfilled,
        (state, action) => {
          state.periodoComparativo.loading = false;
          state.periodoComparativo.items = action.payload.data;
          state.periodoComparativo.status = "succeeded";
        },
      )

      .addCase(getTransacao.pending, (state) => {
        state.itemById.status = "loading";
        state.itemById.error = null;
      })
      .addCase(getTransacao.fulfilled, (state, action) => {
        state.itemById.status = "succeeded";
        state.itemById.item = action.payload.data;
      })
      .addCase(getTransacao.rejected, (state, action) => {
        state.itemById.status = "failed";
        state.itemById.error = action.payload || "Erro ao carregar transação";
      })

      .addCase(deleteTransactions.pending, (state) => {
        state.loadingDelete = true;
        state.errorDelete = null;
      })
      .addCase(deleteTransactions.fulfilled, (state, action) => {
        const transacao = state.periodoSelecionado.items.find(
          (item) => item.id === action.payload,
        );
        state.loadingDelete = false;
        state.periodoSelecionado.items = state.periodoSelecionado.items.filter(
          (item) => item.id !== action.payload,
        );
        state.successDelete = "Transação excluida com sucesso";
        if (
          state.getSaldoTotal !== null &&
          transacao &&
          !envolveRecorrencia(transacao) &&
          !transacao.invoiceId &&
          transacao.status !== 0 &&
          afetaSaldoAtual(transacao.transactionDate)
        ) {
          state.getSaldoTotal -= impactoNoSaldo(transacao);
        }
      })
      .addCase(deleteTransactions.rejected, (state, action) => {
        state.loadingDelete = false;
        state.errorDelete = action.payload || "Erro ao deletar transação";
      })
      .addCase(fetchBalanceSummary.fulfilled, (state, action) => {
        state.balanceSummary = action.payload;
        if (state.getSaldoTotal === null) {
          state.getSaldoTotal = action.payload.realBalance;
        }
      })
      .addCase(settleTransaction.fulfilled, (state, action) => {
        const updated = action.payload;
        const idx = state.periodoSelecionado.items.findIndex((i) => i.id === updated.id);
        if (idx >= 0) {
          state.periodoSelecionado.items[idx] = {
            ...state.periodoSelecionado.items[idx],
            ...updated,
            status: 1,
          };
        }
      })
      .addCase(createRefund.fulfilled, (state, action) => {
        state.periodoSelecionado.items.unshift(action.payload);
      });
  },
});

export const {
  clearError,
  clearSuccess,
  limpaCreateError,
  limpaGetPeriodoSelecionado,
  limpaPeriodoComparativo,
  limpaUpdateError,
  setMesReferencia,
} = transactionSlice.actions;
export default transactionSlice.reducer;
