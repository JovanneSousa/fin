import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import api from "../../Services/api";
import type { ErrorResponse } from "./categories";
import { logout } from "./auth";

export type CardBrand = 0 | 1 | 2 | 3 | 4 | 5;
export type InvoiceStatus = 0 | 1 | 2 | 3 | 4;

export interface CreditCardItem {
  id: string;
  name: string;
  nickname?: string | null;
  brand: CardBrand;
  lastFourDigits?: string | null;
  creditLimit: number;
  committedLimit: number;
  availableLimit: number;
  closingDay: number;
  dueDay: number;
  bestPurchaseDay: number;
  defaultWalletId: string;
  defaultWalletName?: string | null;
  corId?: string | null;
  colorHex?: string | null;
  isActive: boolean;
  currentInvoiceId?: string | null;
  currentInvoiceCompetence?: string | null;
  currentInvoiceAmount: number;
}

export interface CreateCreditCardPayload {
  name: string;
  nickname?: string;
  brand: CardBrand;
  lastFourDigits?: string;
  creditLimit: number;
  closingDay: number;
  dueDay: number;
  defaultWalletId?: string;
}

export interface InvoiceItem {
  id: string;
  title: string;
  amount: number;
  nature: number;
  transactionDate: string;
  categoryId: string;
  categoryName?: string | null;
  installmentCurrent?: number | null;
  installmentsTotal?: number | null;
  installmentPlanId?: string | null;
}

export interface InvoiceDetail {
  id: string;
  creditCardId: string;
  creditCardName?: string | null;
  competence: string;
  closingDate: string;
  dueDate: string;
  status: InvoiceStatus;
  totalAmount: number;
  carriedOverAmount: number;
  netDueAmount: number;
  paidAmount: number;
  remainingBalance: number;
  byCategory: { categoryId: string; categoryName: string; amount: number }[];
  items: InvoiceItem[];
  payments: { id: string; walletId: string; amount: number; paidAt: string }[];
}

export interface InvoiceTimelineItem {
  id: string;
  competence: string;
  closingDate: string;
  dueDate: string;
  status: InvoiceStatus;
  totalAmount: number;
  carriedOverAmount: number;
  paidAmount: number;
  remainingBalance: number;
}

interface CardsState {
  items: CreditCardItem[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  creating: boolean;
  createError: string | null;
  selectedInvoice: InvoiceDetail | null;
  invoiceLoading: boolean;
  invoiceError: string | null;
  timeline: InvoiceTimelineItem[];
  actionLoading: boolean;
  actionError: string | null;
}

const initialState: CardsState = {
  items: [],
  status: "idle",
  error: null,
  creating: false,
  createError: null,
  selectedInvoice: null,
  invoiceLoading: false,
  invoiceError: null,
  timeline: [],
  actionLoading: false,
  actionError: null,
};

export const fetchCards = createAsyncThunk<CreditCardItem[], void, { rejectValue: string }>(
  "cards/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<{ success: boolean; data: CreditCardItem[] }>("api/cards");
      return response.data.data ?? [];
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao carregar cartões");
      }
      return rejectWithValue("Erro ao carregar cartões");
    }
  },
);

export const createCard = createAsyncThunk<
  CreditCardItem,
  CreateCreditCardPayload,
  { rejectValue: string }
>("cards/create", async (payload, { rejectWithValue }) => {
  try {
    const response = await api.post<{ success: boolean; data: CreditCardItem }>("api/cards", payload);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError<ErrorResponse>(error)) {
      return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao cadastrar cartão");
    }
    return rejectWithValue("Erro ao cadastrar cartão");
  }
});

export const updateCard = createAsyncThunk<
  CreditCardItem,
  { id: string; payload: CreateCreditCardPayload },
  { rejectValue: string }
>("cards/update", async ({ id, payload }, { rejectWithValue }) => {
  try {
    const response = await api.put<{ success: boolean; data: CreditCardItem }>(
      `api/cards/${id}`,
      payload,
    );
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError<ErrorResponse>(error)) {
      return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao atualizar cartão");
    }
    return rejectWithValue("Erro ao atualizar cartão");
  }
});

export const archiveCard = createAsyncThunk<string, string, { rejectValue: string }>(
  "cards/archive",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`api/cards/${id}`);
      return id;
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao arquivar cartão");
      }
      return rejectWithValue("Erro ao arquivar cartão");
    }
  },
);

export const fetchCardTimeline = createAsyncThunk<
  InvoiceTimelineItem[],
  string,
  { rejectValue: string }
>("cards/fetchTimeline", async (cardId, { rejectWithValue }) => {
  try {
    const response = await api.get<{ success: boolean; data: InvoiceTimelineItem[] }>(
      `api/cards/${cardId}/invoices/timeline`,
    );
    return response.data.data ?? [];
  } catch (error) {
    if (axios.isAxiosError<ErrorResponse>(error)) {
      return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao carregar faturas");
    }
    return rejectWithValue("Erro ao carregar faturas");
  }
});

export const fetchInvoiceByCompetence = createAsyncThunk<
  InvoiceDetail,
  { cardId: string; competence: string },
  { rejectValue: string }
>("cards/fetchInvoiceByCompetence", async ({ cardId, competence }, { rejectWithValue }) => {
  try {
    const response = await api.get<{ success: boolean; data: InvoiceDetail }>(
      `api/invoices/card/${cardId}/competence/${competence}`,
    );
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError<ErrorResponse>(error)) {
      return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao carregar fatura");
    }
    return rejectWithValue("Erro ao carregar fatura");
  }
});

export const payInvoice = createAsyncThunk<
  InvoiceDetail,
  { invoiceId: string; amount: number; walletId?: string; paymentDate?: string },
  { rejectValue: string }
>("cards/payInvoice", async ({ invoiceId, amount, walletId, paymentDate }, { rejectWithValue }) => {
  try {
    const response = await api.post<{ success: boolean; data: InvoiceDetail }>(
      `api/invoices/${invoiceId}/pay`,
      { amount, walletId, paymentDate },
    );
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError<ErrorResponse>(error)) {
      return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao pagar fatura");
    }
    return rejectWithValue("Erro ao pagar fatura");
  }
});

export const updateInvoicePayment = createAsyncThunk<
  InvoiceDetail,
  {
    invoiceId: string;
    paymentId: string;
    amount: number;
    paymentDate?: string;
    walletId?: string;
  },
  { rejectValue: string }
>(
  "cards/updateInvoicePayment",
  async ({ invoiceId, paymentId, amount, paymentDate, walletId }, { rejectWithValue }) => {
    try {
      const response = await api.put<{ success: boolean; data: InvoiceDetail }>(
        `api/invoices/${invoiceId}/payments/${paymentId}`,
        { amount, paymentDate, walletId },
      );
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(
          error.response?.data?.errors?.[0] ?? "Erro ao atualizar pagamento da fatura",
        );
      }
      return rejectWithValue("Erro ao atualizar pagamento da fatura");
    }
  },
);

export const cancelInvoicePayment = createAsyncThunk<
  InvoiceDetail,
  { invoiceId: string; paymentId: string },
  { rejectValue: string }
>("cards/cancelInvoicePayment", async ({ invoiceId, paymentId }, { rejectWithValue }) => {
  try {
    const response = await api.delete<{ success: boolean; data: InvoiceDetail }>(
      `api/invoices/${invoiceId}/payments/${paymentId}`,
    );
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError<ErrorResponse>(error)) {
      return rejectWithValue(
        error.response?.data?.errors?.[0] ?? "Erro ao cancelar pagamento da fatura",
      );
    }
    return rejectWithValue("Erro ao cancelar pagamento da fatura");
  }
});

export const carryOverInvoice = createAsyncThunk<InvoiceDetail, string, { rejectValue: string }>(
  "cards/carryOver",
  async (invoiceId, { rejectWithValue }) => {
    try {
      const response = await api.post<{ success: boolean; data: InvoiceDetail }>(
        `api/invoices/${invoiceId}/carry-over`,
      );
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao transportar saldo");
      }
      return rejectWithValue("Erro ao transportar saldo");
    }
  },
);

export const applyInvoiceRefund = createAsyncThunk<
  InvoiceDetail,
  {
    invoiceId: string;
    description: string;
    amount: number;
    categoryId: string;
    refundDate?: string;
  },
  { rejectValue: string }
>(
  "cards/applyInvoiceRefund",
  async ({ invoiceId, description, amount, categoryId, refundDate }, { rejectWithValue }) => {
    try {
      const response = await api.post<{ success: boolean; data: InvoiceDetail }>(
        `api/invoices/${invoiceId}/refund`,
        { description, amount, categoryId, refundDate },
      );
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao registrar estorno na fatura");
      }
      return rejectWithValue("Erro ao registrar estorno na fatura");
    }
  },
);

export const anticipateInvoiceInstallments = createAsyncThunk<
  InvoiceDetail,
  {
    invoiceId: string;
    transactionIds: string[];
    discountAmount?: number;
    discountCategoryId?: string;
  },
  { rejectValue: string }
>(
  "cards/anticipateInstallments",
  async ({ invoiceId, transactionIds, discountAmount, discountCategoryId }, { rejectWithValue }) => {
    try {
      const response = await api.post<{ success: boolean; data: InvoiceDetail }>(
        `api/invoices/${invoiceId}/anticipate`,
        { transactionIds, discountAmount: discountAmount ?? 0, discountCategoryId },
      );
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao antecipar parcelas");
      }
      return rejectWithValue("Erro ao antecipar parcelas");
    }
  },
);

const cardsSlice = createSlice({
  name: "cards",
  initialState,
  reducers: {
    clearCardCreateError(state) {
      state.createError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCards.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCards.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchCards.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Erro ao carregar cartões";
      })
      .addCase(createCard.pending, (state) => {
        state.creating = true;
        state.createError = null;
      })
      .addCase(createCard.fulfilled, (state, action) => {
        state.creating = false;
        state.items.push(action.payload);
      })
      .addCase(createCard.rejected, (state, action) => {
        state.creating = false;
        state.createError = action.payload ?? "Erro ao cadastrar cartão";
      })
      .addCase(updateCard.pending, (state) => {
        state.creating = true;
        state.createError = null;
      })
      .addCase(updateCard.fulfilled, (state, action) => {
        state.creating = false;
        state.items = state.items.map((c) => (c.id === action.payload.id ? action.payload : c));
      })
      .addCase(updateCard.rejected, (state, action) => {
        state.creating = false;
        state.createError = action.payload ?? "Erro ao atualizar cartão";
      })
      .addCase(archiveCard.fulfilled, (state, action) => {
        state.items = state.items.filter((c) => c.id !== action.payload);
        if (state.items.length === 0) {
          state.selectedInvoice = null;
          state.timeline = [];
        }
      })
      .addCase(fetchCardTimeline.fulfilled, (state, action) => {
        state.timeline = action.payload;
      })
      .addCase(fetchInvoiceByCompetence.pending, (state) => {
        state.invoiceLoading = true;
        state.invoiceError = null;
      })
      .addCase(fetchInvoiceByCompetence.fulfilled, (state, action) => {
        state.invoiceLoading = false;
        state.selectedInvoice = action.payload;
      })
      .addCase(fetchInvoiceByCompetence.rejected, (state, action) => {
        state.invoiceLoading = false;
        state.invoiceError = action.payload ?? "Erro ao carregar fatura";
      })
      .addCase(payInvoice.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(payInvoice.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.selectedInvoice = action.payload;
      })
      .addCase(payInvoice.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao pagar fatura";
      })
      .addCase(updateInvoicePayment.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(updateInvoicePayment.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.selectedInvoice = action.payload;
      })
      .addCase(updateInvoicePayment.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao atualizar pagamento da fatura";
      })
      .addCase(cancelInvoicePayment.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(cancelInvoicePayment.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.selectedInvoice = action.payload;
      })
      .addCase(cancelInvoicePayment.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao cancelar pagamento da fatura";
      })
      .addCase(carryOverInvoice.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(carryOverInvoice.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.selectedInvoice = action.payload;
      })
      .addCase(carryOverInvoice.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao transportar saldo";
      })
      .addCase(applyInvoiceRefund.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(applyInvoiceRefund.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.selectedInvoice = action.payload;
      })
      .addCase(applyInvoiceRefund.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao registrar estorno na fatura";
      })
      .addCase(anticipateInvoiceInstallments.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(anticipateInvoiceInstallments.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.selectedInvoice = action.payload;
      })
      .addCase(anticipateInvoiceInstallments.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao antecipar parcelas";
      })
      .addCase(logout, () => initialState);
  },
});

export const { clearCardCreateError } = cardsSlice.actions;
export default cardsSlice.reducer;
