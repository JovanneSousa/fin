import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import api from "../../Services/api";
import type { ErrorResponse } from "./categories";
import { logout } from "./auth";

export type WalletType = 0 | 1 | 2 | 3 | 4;

export interface WalletReserveItem {
  id: string;
  walletId: string;
  name: string;
  currentAmount: number;
  targetAmount?: number | null;
  progressPercentage?: number | null;
  corId?: string | null;
  colorHex?: string | null;
  iconId?: string | null;
  iconName?: string | null;
  isActive: boolean;
}

export interface WalletItem {
  id: string;
  name: string;
  nickname?: string | null;
  type: WalletType;
  initialBalance: number;
  realBalance: number;
  reservedBalance: number;
  availableBalance: number;
  projectedBalance: number;
  isDefault: boolean;
  isActive: boolean;
  corId?: string | null;
  colorHex?: string | null;
  iconId?: string | null;
  iconName?: string | null;
  reserves: WalletReserveItem[];
}

export interface CreateWalletPayload {
  name: string;
  nickname?: string;
  type: WalletType;
  initialBalance: number;
  corId?: string;
  iconId?: string;
}

export interface UpdateWalletPayload {
  name: string;
  nickname?: string;
  type: WalletType;
  corId?: string;
  iconId?: string;
}

export interface TransferBetweenWalletsPayload {
  sourceWalletId: string;
  destinationWalletId: string;
  amount: number;
  date?: string;
  description?: string;
}

export interface AdjustWalletBalancePayload {
  targetRealBalance: number;
  date?: string;
  reason?: string;
}

export interface CreateWalletReservePayload {
  name: string;
  targetAmount?: number | null;
  initialAmount?: number;
}

export interface UpdateWalletReservePayload {
  name: string;
  targetAmount?: number | null;
}

interface WalletsState {
  items: WalletItem[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  actionLoading: boolean;
  actionError: string | null;
}

const initialState: WalletsState = {
  items: [],
  status: "idle",
  error: null,
  actionLoading: false,
  actionError: null,
};

const extractError = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ErrorResponse | undefined;
    if (data?.errors?.length) return data.errors[0];
  }
  return fallback;
};

export const fetchWallets = createAsyncThunk<
  WalletItem[],
  boolean | void,
  { rejectValue: string }
>("wallets/fetchAll", async (includeInactive, { rejectWithValue }) => {
  try {
    const query = includeInactive ? "?includeInactive=true" : "";
    const response = await api.get<{ success: boolean; data: WalletItem[] }>(
      `api/wallets${query}`,
    );
    return response.data.data ?? [];
  } catch (error) {
    return rejectWithValue(
      extractError(error, "Não foi possível carregar as carteiras."),
    );
  }
});

export const createWallet = createAsyncThunk<
  WalletItem,
  CreateWalletPayload,
  { rejectValue: string }
>("wallets/create", async (payload, { rejectWithValue }) => {
  try {
    const response = await api.post<{ success: boolean; data: WalletItem }>(
      "api/wallets",
      payload,
    );
    return response.data.data;
  } catch (error) {
    return rejectWithValue(extractError(error, "Erro ao criar carteira."));
  }
});

export const updateWallet = createAsyncThunk<
  WalletItem,
  { id: string; payload: UpdateWalletPayload },
  { rejectValue: string }
>("wallets/update", async ({ id, payload }, { rejectWithValue }) => {
  try {
    const response = await api.put<{ success: boolean; data: WalletItem }>(
      `api/wallets/${id}`,
      payload,
    );
    return response.data.data;
  } catch (error) {
    return rejectWithValue(extractError(error, "Erro ao atualizar carteira."));
  }
});

export const setDefaultWallet = createAsyncThunk<
  WalletItem,
  string,
  { rejectValue: string }
>("wallets/setDefault", async (id, { rejectWithValue }) => {
  try {
    const response = await api.post<{ success: boolean; data: WalletItem }>(
      `api/wallets/${id}/set-default`,
    );
    return response.data.data;
  } catch (error) {
    return rejectWithValue(
      extractError(error, "Erro ao definir carteira padrão."),
    );
  }
});

export const archiveWallet = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("wallets/archive", async (id, { rejectWithValue }) => {
  try {
    await api.delete(`api/wallets/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(extractError(error, "Erro ao arquivar carteira."));
  }
});

export const transferBetweenWallets = createAsyncThunk<
  { sourceWallet: WalletItem; destinationWallet: WalletItem },
  TransferBetweenWalletsPayload,
  { rejectValue: string }
>("wallets/transfer", async (payload, { rejectWithValue }) => {
  try {
    const response = await api.post<{
      success: boolean;
      data: { sourceWallet: WalletItem; destinationWallet: WalletItem };
    }>("api/wallets/transfer", payload);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(
      extractError(error, "Erro ao realizar transferência."),
    );
  }
});

export const adjustWalletBalance = createAsyncThunk<
  WalletItem,
  { id: string; payload: AdjustWalletBalancePayload },
  { rejectValue: string }
>("wallets/adjustBalance", async ({ id, payload }, { rejectWithValue }) => {
  try {
    const response = await api.post<{
      success: boolean;
      data: { wallet: WalletItem };
    }>(`api/wallets/${id}/adjust-balance`, payload);
    return response.data.data.wallet;
  } catch (error) {
    return rejectWithValue(extractError(error, "Erro ao conciliar saldo."));
  }
});

export const createWalletReserve = createAsyncThunk<
  WalletReserveItem,
  { walletId: string; payload: CreateWalletReservePayload },
  { rejectValue: string }
>("wallets/createReserve", async ({ walletId, payload }, { rejectWithValue }) => {
  try {
    const response = await api.post<{
      success: boolean;
      data: WalletReserveItem;
    }>(`api/wallets/${walletId}/reserves`, payload);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(extractError(error, "Erro ao criar caixinha."));
  }
});

export const updateWalletReserve = createAsyncThunk<
  WalletReserveItem,
  { walletId: string; reserveId: string; payload: UpdateWalletReservePayload },
  { rejectValue: string }
>(
  "wallets/updateReserve",
  async ({ walletId, reserveId, payload }, { rejectWithValue }) => {
    try {
      const response = await api.put<{
        success: boolean;
        data: WalletReserveItem;
      }>(`api/wallets/${walletId}/reserves/${reserveId}`, payload);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        extractError(error, "Erro ao atualizar caixinha."),
      );
    }
  },
);

export const allocateReserve = createAsyncThunk<
  WalletReserveItem,
  { walletId: string; reserveId: string; amount: number },
  { rejectValue: string }
>(
  "wallets/allocateReserve",
  async ({ walletId, reserveId, amount }, { rejectWithValue }) => {
    try {
      const response = await api.post<{
        success: boolean;
        data: WalletReserveItem;
      }>(`api/wallets/${walletId}/reserves/${reserveId}/allocate`, { amount });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        extractError(error, "Erro ao guardar valor na caixinha."),
      );
    }
  },
);

export const redeemReserve = createAsyncThunk<
  WalletReserveItem,
  { walletId: string; reserveId: string; amount: number },
  { rejectValue: string }
>(
  "wallets/redeemReserve",
  async ({ walletId, reserveId, amount }, { rejectWithValue }) => {
    try {
      const response = await api.post<{
        success: boolean;
        data: WalletReserveItem;
      }>(`api/wallets/${walletId}/reserves/${reserveId}/redeem`, { amount });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        extractError(error, "Erro ao resgatar valor da caixinha."),
      );
    }
  },
);

export const deleteWalletReserve = createAsyncThunk<
  { walletId: string; reserveId: string },
  { walletId: string; reserveId: string },
  { rejectValue: string }
>(
  "wallets/deleteReserve",
  async ({ walletId, reserveId }, { rejectWithValue }) => {
    try {
      await api.delete(`api/wallets/${walletId}/reserves/${reserveId}`);
      return { walletId, reserveId };
    } catch (error) {
      return rejectWithValue(extractError(error, "Erro ao excluir caixinha."));
    }
  },
);

const upsertWallet = (items: WalletItem[], updated: WalletItem) => {
  const idx = items.findIndex((w) => w.id === updated.id);
  if (idx >= 0) {
    items[idx] = updated;
  } else {
    items.push(updated);
  }
};

const walletsSlice = createSlice({
  name: "wallets",
  initialState,
  reducers: {
    clearWalletActionError: (state) => {
      state.actionError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWallets.pending, (state) => {
        if (state.status === "idle") state.status = "loading";
        state.error = null;
      })
      .addCase(fetchWallets.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchWallets.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Erro ao carregar carteiras.";
      })
      .addCase(createWallet.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(createWallet.fulfilled, (state, action) => {
        state.actionLoading = false;
        upsertWallet(state.items, action.payload);
      })
      .addCase(createWallet.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao criar carteira.";
      })
      .addCase(updateWallet.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(updateWallet.fulfilled, (state, action) => {
        state.actionLoading = false;
        upsertWallet(state.items, action.payload);
      })
      .addCase(updateWallet.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao atualizar carteira.";
      })
      .addCase(setDefaultWallet.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(setDefaultWallet.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.items = state.items.map((w) =>
          w.id === action.payload.id
            ? action.payload
            : { ...w, isDefault: false },
        );
      })
      .addCase(setDefaultWallet.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError =
          action.payload ?? "Erro ao definir carteira padrão.";
      })
      .addCase(archiveWallet.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(archiveWallet.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.items = state.items.filter((w) => w.id !== action.payload);
      })
      .addCase(archiveWallet.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao arquivar carteira.";
      })
      .addCase(transferBetweenWallets.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(transferBetweenWallets.fulfilled, (state, action) => {
        state.actionLoading = false;
        upsertWallet(state.items, action.payload.sourceWallet);
        upsertWallet(state.items, action.payload.destinationWallet);
      })
      .addCase(transferBetweenWallets.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro na transferência.";
      })
      .addCase(adjustWalletBalance.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(adjustWalletBalance.fulfilled, (state, action) => {
        state.actionLoading = false;
        upsertWallet(state.items, action.payload);
      })
      .addCase(adjustWalletBalance.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao conciliar saldo.";
      })
      .addCase(createWalletReserve.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(createWalletReserve.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(createWalletReserve.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao criar caixinha.";
      })
      .addCase(updateWalletReserve.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(updateWalletReserve.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(updateWalletReserve.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao atualizar caixinha.";
      })
      .addCase(allocateReserve.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(allocateReserve.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(allocateReserve.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao alocar na caixinha.";
      })
      .addCase(redeemReserve.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(redeemReserve.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(redeemReserve.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao resgatar da caixinha.";
      })
      .addCase(deleteWalletReserve.pending, (state) => {
        state.actionLoading = true;
        state.actionError = null;
      })
      .addCase(deleteWalletReserve.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(deleteWalletReserve.rejected, (state, action) => {
        state.actionLoading = false;
        state.actionError = action.payload ?? "Erro ao excluir caixinha.";
      })
      .addCase(logout, () => initialState);
  },
});

export const { clearWalletActionError } = walletsSlice.actions;
export default walletsSlice.reducer;
