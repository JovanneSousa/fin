import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import api from "../../Services/api";
import type { ErrorResponse } from "./categories";
import { logout } from "./auth";
import type { TransactionType } from "../../Utils/Enums/Transacao";

export type RecurrenceFrequency = 0 | 1 | 2 | 3 | 4 | 5;
export type RecurrenceDayRule = 0 | 1 | 2;
export type RecurrenceStatus = 0 | 1 | 2;

export interface RecurrenceAmountHistoryItem {
  id: string;
  previousAmount: number;
  newAmount: number;
  effectiveFrom: string;
  changedAt: string;
}

export interface RecurrenceRuleItem {
  id: string;
  type: TransactionType;
  title: string;
  currentAmount: number;
  frequency: RecurrenceFrequency;
  dayRule: RecurrenceDayRule;
  billingDay: number;
  autoSettle: boolean;
  categoryId: string;
  categoryName?: string | null;
  walletId?: string | null;
  creditCardId?: string | null;
  creditCardName?: string | null;
  status: RecurrenceStatus;
  startDate: string;
  endDate?: string | null;
  lastGeneratedCompetence?: string | null;
  amountHistory: RecurrenceAmountHistoryItem[];
}

export interface SubscriptionsSummary {
  activeCount: number;
  monthlyTotal: number;
  annualizedTotal: number;
  items: {
    recurrenceRuleId: string;
    title: string;
    currentAmount: number;
    monthlyEquivalent: number;
    annualizedAmount: number;
    frequency: RecurrenceFrequency;
    categoryId: string;
    categoryName?: string | null;
    creditCardId?: string | null;
    creditCardName?: string | null;
    walletId?: string | null;
    walletName?: string | null;
    nextDueDate?: string | null;
  }[];
}

export interface CreateRecurrenceRulePayload {
  type: TransactionType;
  title: string;
  amount: number;
  frequency: RecurrenceFrequency;
  dayRule: RecurrenceDayRule;
  billingDay: number;
  autoSettle: boolean;
  categoryId: string;
  walletId?: string | null;
  creditCardId?: string | null;
  startDate: string;
  endDate?: string | null;
}

interface RecurrencesState {
  items: RecurrenceRuleItem[];
  subscriptionsSummary: SubscriptionsSummary | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  creating: boolean;
  createError: string | null;
  actionLoadingId: string | null;
}

const initialState: RecurrencesState = {
  items: [],
  subscriptionsSummary: null,
  status: "idle",
  error: null,
  creating: false,
  createError: null,
  actionLoadingId: null,
};

export const fetchRecurrences = createAsyncThunk<RecurrenceRuleItem[], void, { rejectValue: string }>(
  "recurrences/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<{ success: boolean; data: RecurrenceRuleItem[] }>("api/recurrences");
      return response.data.data ?? [];
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao carregar recorrências");
      }
      return rejectWithValue("Erro ao carregar recorrências");
    }
  },
);

export const fetchSubscriptionsSummary = createAsyncThunk<
  SubscriptionsSummary,
  void,
  { rejectValue: string }
>("recurrences/fetchSubscriptionsSummary", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<{ success: boolean; data: SubscriptionsSummary }>(
      "api/recurrences/subscriptions-summary",
    );
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError<ErrorResponse>(error)) {
      return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao carregar resumo de assinaturas");
    }
    return rejectWithValue("Erro ao carregar resumo de assinaturas");
  }
});

export const createRecurrence = createAsyncThunk<
  RecurrenceRuleItem,
  CreateRecurrenceRulePayload,
  { rejectValue: string }
>("recurrences/create", async (payload, { rejectWithValue }) => {
  try {
    const response = await api.post<{ success: boolean; data: RecurrenceRuleItem }>("api/recurrences", payload);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError<ErrorResponse>(error)) {
      return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao criar recorrência");
    }
    return rejectWithValue("Erro ao criar recorrência");
  }
});

export const pauseRecurrence = createAsyncThunk<RecurrenceRuleItem, string, { rejectValue: string }>(
  "recurrences/pause",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.patch<{ success: boolean; data: RecurrenceRuleItem }>(`api/recurrences/${id}/pause`);
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao pausar recorrência");
      }
      return rejectWithValue("Erro ao pausar recorrência");
    }
  },
);

export const resumeRecurrence = createAsyncThunk<RecurrenceRuleItem, string, { rejectValue: string }>(
  "recurrences/resume",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.patch<{ success: boolean; data: RecurrenceRuleItem }>(`api/recurrences/${id}/resume`);
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao reativar recorrência");
      }
      return rejectWithValue("Erro ao reativar recorrência");
    }
  },
);

export const cancelRecurrence = createAsyncThunk<RecurrenceRuleItem, string, { rejectValue: string }>(
  "recurrences/cancel",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.patch<{ success: boolean; data: RecurrenceRuleItem }>(`api/recurrences/${id}/cancel`);
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao cancelar recorrência");
      }
      return rejectWithValue("Erro ao cancelar recorrência");
    }
  },
);

export const updateRecurrenceAmount = createAsyncThunk<
  RecurrenceRuleItem,
  { id: string; newAmount: number },
  { rejectValue: string }
>("recurrences/updateAmount", async ({ id, newAmount }, { rejectWithValue }) => {
  try {
    const response = await api.patch<{ success: boolean; data: RecurrenceRuleItem }>(`api/recurrences/${id}/amount`, {
      newAmount,
    });
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError<ErrorResponse>(error)) {
      return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao reajustar valor");
    }
    return rejectWithValue("Erro ao reajustar valor");
  }
});

const replaceItem = (items: RecurrenceRuleItem[], updated: RecurrenceRuleItem) => {
  const index = items.findIndex((i) => i.id === updated.id);
  if (index >= 0) {
    items[index] = updated;
  }
};

const recurrencesSlice = createSlice({
  name: "recurrences",
  initialState,
  reducers: {
    clearRecurrenceCreateError(state) {
      state.createError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRecurrences.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchRecurrences.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchRecurrences.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Erro ao carregar recorrências";
      })
      .addCase(fetchSubscriptionsSummary.fulfilled, (state, action) => {
        state.subscriptionsSummary = action.payload;
      })
      .addCase(createRecurrence.pending, (state) => {
        state.creating = true;
        state.createError = null;
      })
      .addCase(createRecurrence.fulfilled, (state, action) => {
        state.creating = false;
        state.createError = null;
        state.items.unshift(action.payload);
      })
      .addCase(createRecurrence.rejected, (state, action) => {
        state.creating = false;
        state.createError = action.payload ?? "Erro ao criar recorrência";
      })
      .addCase(pauseRecurrence.pending, (state, action) => {
        state.actionLoadingId = action.meta.arg;
      })
      .addCase(pauseRecurrence.fulfilled, (state, action) => {
        state.actionLoadingId = null;
        replaceItem(state.items, action.payload);
      })
      .addCase(pauseRecurrence.rejected, (state) => {
        state.actionLoadingId = null;
      })
      .addCase(resumeRecurrence.pending, (state, action) => {
        state.actionLoadingId = action.meta.arg;
      })
      .addCase(resumeRecurrence.fulfilled, (state, action) => {
        state.actionLoadingId = null;
        replaceItem(state.items, action.payload);
      })
      .addCase(resumeRecurrence.rejected, (state) => {
        state.actionLoadingId = null;
      })
      .addCase(cancelRecurrence.pending, (state, action) => {
        state.actionLoadingId = action.meta.arg;
      })
      .addCase(cancelRecurrence.fulfilled, (state, action) => {
        state.actionLoadingId = null;
        replaceItem(state.items, action.payload);
      })
      .addCase(cancelRecurrence.rejected, (state) => {
        state.actionLoadingId = null;
      })
      .addCase(updateRecurrenceAmount.pending, (state, action) => {
        state.actionLoadingId = action.meta.arg.id;
      })
      .addCase(updateRecurrenceAmount.fulfilled, (state, action) => {
        state.actionLoadingId = null;
        replaceItem(state.items, action.payload);
      })
      .addCase(updateRecurrenceAmount.rejected, (state) => {
        state.actionLoadingId = null;
      })
      .addCase(logout, () => initialState);
  },
});

export const { clearRecurrenceCreateError } = recurrencesSlice.actions;
export default recurrencesSlice.reducer;
