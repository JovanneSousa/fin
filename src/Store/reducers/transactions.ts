import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import api from "../../Services/api";
import type { Category, ErrorResponse } from "./categories";
import axios from "axios";
import {
  formatarDataISO,
  primeiroDiaMes,
  subtraiMeses,
  ultimoDiaMesAtual,
} from "../../Utils/Datas";
import { logarUsuario } from "./auth";
import { TransactionType } from "../../Utils/Enums/Transacao";

export interface TransactionFilter {
  startDate: string;
  endDate: string;
}

export type ResponsePayload<T> = {
  success: boolean | null;
  data: T;
};

export type Transacao = {
  id?: string;
  titulo: string;
  valor: number;
  categoriaId: string;
  dataMovimentacao: string;
  isRecurring: boolean;
  type?: TransactionType;
  categoria?: Category;
  parcelas?: number | undefined;
};

export type CreateTransactionRequest = {
  type: TransactionType;
  description: string;
  amount: number;
  categoryId: string;
  transactionDate: string;
  isRecurring: boolean;
  parcelas?: number;
};

export type SaldoMes = {
  mes: string;
  receita: number;
  despesa: number;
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
  };

  itemById: {
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
    item: Transacao | null;
  };

  getSaldoTotal: number | null;
  loadingGetSaldoTotal: boolean;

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
  loadingGetSaldoTotal: false,

  itemById: {
    status: "idle",
    error: null,
    item: null,
  },

  loadingDelete: false,
  errorDelete: null,
  successDelete: null,
};

export const createTransaction = createAsyncThunk<
  ResponsePayload<Transacao>,
  CreateTransactionRequest,
  { rejectValue: string }
>("transactions/create", async (transaction, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token");

    const response = await api.post("api/transacoes/novo", transaction, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.data;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const data = err.response?.data.errors[0];
      if (data) return rejectWithValue(data);
    }
    return rejectWithValue("Erro inesperado ao criar transação");
  }
});

export const updateTransaction = createAsyncThunk<
  ResponsePayload<Transacao>,
  Transacao,
  { rejectValue: string }
>("transactions/update", async (transaction, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token");

    const response = await api.put(
      `api/transacoes/${transaction.id}`,
      transaction,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    return response.data;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const data = err.response?.data.errors[0];
      if (data) return rejectWithValue(data);
    }
    return rejectWithValue("Erro ao atualizar transação");
  }
});

export const fetchSaldoTotal = createAsyncThunk<
  ResponsePayload<number>,
  void,
  { rejectValue: string }
>("saldoTotal/fetch", async (_, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token");

    const response = await api.get(`api/transacoes/saldo`, {
      headers: { Authorization: `Bearer ${token}` },
    });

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
      const token = localStorage.getItem("token");

      const response = await api.get(
        `api/transacoes/periodo?startDate=${startDate}&endDate=${endDate}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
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
  number,
  { rejectValue: string }
>("transactions/periodoComparativo", async (params, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token");

    const fim = ultimoDiaMesAtual();
    const endDate = formatarDataISO(fim);
    const startDate = formatarDataISO(subtraiMeses(fim, params));

    const response = await api.get(
      `api/transacoes/saldo-mes?startDate=${startDate}&endDate=${endDate}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );

    return response.data;
  } catch {
    return rejectWithValue("Erro ao carregar período comparativo");
  }
});

export const getTransacao = createAsyncThunk<
  ResponsePayload<Transacao>,
  string,
  { rejectValue: string }
>("transaction/fetch", async (id, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token");

    const response = await api.get(`api/transacoes/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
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
  { rejectValue: string }
>("transactions/delete", async (id, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token");

    await api.delete(`api/transacoes/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return id;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const data = err.response?.data.errors[0];
      if (data) return rejectWithValue(data);
    }
    return rejectWithValue("Erro ao deletar transações");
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
      .addCase(createTransaction.pending, (state) => {
        state.createTrancacao.status = "loading";
        state.createTrancacao.error = null;
      })
      .addCase(createTransaction.fulfilled, (state, action) => {
        state.createTrancacao.status = "succeeded";
        state.periodoSelecionado.items.push(action.payload.data);
        // todo recalcular valor do periodo comparativo
        state.createTrancacao.success = "Transação criada com sucesso";
        if (state.getSaldoTotal != null) {
          state.getSaldoTotal +=
            action.payload.data.type === TransactionType.Renda
              ? action.payload.data.valor
              : -action.payload.data.valor;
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
        state.updateTransacao.status = "succeeded";
        state.periodoSelecionado.items = state.periodoSelecionado.items.map(
          (t) => (t.id === action.payload.data.id ? action.payload.data : t),
        );
        // todo recalcular valor do periodo comparativo
        state.updateTransacao.success = "Transação atualizada com sucesso";
      })
      .addCase(updateTransaction.rejected, (state, action) => {
        state.updateTransacao.status = "failed";
        state.updateTransacao.error =
          action.payload || "Erro ao atualizar transação";
      })

      .addCase(fetchSaldoTotal.fulfilled, (state, action) => {
        state.loadingGetSaldoTotal = false;
        state.getSaldoTotal = action.payload.data;
      })

      .addCase(fetchTransactionsPeriod.pending, (state, action) => {
        state.periodoSelecionado.loading = true;
        state.periodoSelecionado.error = null;
        state.periodoSelecionado.status = "loading";
        state.periodoSelecionado.startDate = action.meta.arg.startDate;
        state.periodoSelecionado.endDate = action.meta.arg.endDate;
        state.periodoSelecionado.mesReferencia = action.meta.arg.startDate;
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

      .addCase(fetchTransactionsPeriodoComparativo.pending, (state) => {
        state.periodoComparativo.loading = true;
        state.periodoComparativo.error = null;
        state.periodoComparativo.status = "loading";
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
          (item) => item.id == action.payload,
        );
        state.loadingDelete = false;
        state.periodoSelecionado.items = state.periodoSelecionado.items.filter(
          (item) => item.id !== transacao?.id,
        );
        // todo recalcular valor do periodo comparativo
        state.successDelete = "Transação excluida com sucesso";
        if (state.getSaldoTotal != null && transacao) {
          state.getSaldoTotal +=
            transacao.type === TransactionType.Renda
              ? -transacao.valor
              : transacao.valor;
        }
      })
      .addCase(deleteTransactions.rejected, (state, action) => {
        state.loadingDelete = false;
        state.errorDelete = action.payload || "Erro ao deletar transação";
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
