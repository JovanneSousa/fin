import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import api from "../../Services/api";
import type { ErrorResponse } from "./categories";
import { logout } from "./auth";

export type InstallmentFilterStatus = "active" | "completed" | "all";

export interface InstallmentPlanItem {
  id: string;
  originalDescription: string;
  totalAmount: number;
  totalInstallments: number;
  settledInstallments: number;
  competenceInstallmentNumber?: number | null;
  startDate: string;
  lastInstallmentDate?: string;
  categoryId: string;
  categoryName?: string | null;
  walletId?: string | null;
  creditCardId?: string | null;
  creditCardName?: string | null;
  status: number;
  createdAt: string;
}

export interface FetchInstallmentsParams {
  status?: InstallmentFilterStatus;
  competence?: string;
}

export interface CreateInstallmentPlanPayload {
  description: string;
  totalAmount: number;
  totalInstallments: number;
  categoryId: string;
  startDate: string;
  walletId?: string | null;
  creditCardId?: string | null;
  firstInstallmentStatus?: number;
  tagIds?: string[];
}

interface InstallmentsState {
  items: InstallmentPlanItem[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  deletingId: string | null;
}

const initialState: InstallmentsState = {
  items: [],
  status: "idle",
  error: null,
  deletingId: null,
};

export const fetchInstallments = createAsyncThunk<
  InstallmentPlanItem[],
  FetchInstallmentsParams | undefined,
  { rejectValue: string }
>(
  "installments/fetchAll",
  async (params, { rejectWithValue }) => {
    try {
      const queryParams: Record<string, string> = {};
      if (params?.status) queryParams.status = params.status;
      if (params?.competence) queryParams.competence = params.competence;

      const response = await api.get<{ success: boolean; data: InstallmentPlanItem[] }>(
        "api/installments",
        { params: Object.keys(queryParams).length > 0 ? queryParams : undefined },
      );
      return response.data.data ?? [];
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao carregar parcelamentos");
      }
      return rejectWithValue("Erro ao carregar parcelamentos");
    }
  },
);

export const createInstallmentPlan = createAsyncThunk<
  InstallmentPlanItem,
  CreateInstallmentPlanPayload,
  { rejectValue: string }
>("installments/create", async (payload, { rejectWithValue }) => {
  try {
    const response = await api.post<{ success: boolean; data: InstallmentPlanItem }>("api/installments", payload);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError<ErrorResponse>(error)) {
      return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao criar parcelamento");
    }
    return rejectWithValue("Erro ao criar parcelamento");
  }
});

export const deleteInstallmentPlan = createAsyncThunk<string, string, { rejectValue: string }>(
  "installments/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`api/installments/${id}`);
      return id;
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao excluir parcelamento");
      }
      return rejectWithValue("Erro ao excluir parcelamento");
    }
  },
);

const installmentsSlice = createSlice({
  name: "installments",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchInstallments.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchInstallments.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchInstallments.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Erro ao carregar parcelamentos";
      })
      .addCase(createInstallmentPlan.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(deleteInstallmentPlan.pending, (state, action) => {
        state.deletingId = action.meta.arg;
      })
      .addCase(deleteInstallmentPlan.fulfilled, (state, action) => {
        state.deletingId = null;
        state.items = state.items.filter((i) => i.id !== action.payload);
      })
      .addCase(deleteInstallmentPlan.rejected, (state) => {
        state.deletingId = null;
      })
      .addCase(logout, () => initialState);
  },
});

export default installmentsSlice.reducer;
