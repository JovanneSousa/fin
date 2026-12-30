import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";
import api from "../../Services/api";
import type { ErrorResponse } from "./categories";
import { logout } from "./auth";

export const AllocationBucket = {
  Essential: 1,
  Want: 2,
  Savings: 3,
} as const;
export type AllocationBucketValue =
  (typeof AllocationBucket)[keyof typeof AllocationBucket];

export const BudgetStatus = {
  Normal: 1,
  Warning: 2,
  Exceeded: 3,
} as const;
export type BudgetStatusValue =
  (typeof BudgetStatus)[keyof typeof BudgetStatus];

export interface CategoryBudgetItem {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryIconUrl?: string | null;
  categoryColorUrl?: string | null;
  allocationBucket?: AllocationBucketValue | null;
  competence: string;
  plannedAmount: number;
  spentAmount: number;
  remainingAmount: number;
  usagePercent: number;
  warningThresholdPercent: number;
  status: BudgetStatusValue;
}

export interface MonthlyBudgetsResponse {
  competence: string;
  totalPlanned: number;
  totalSpent: number;
  totalRemaining: number;
  overallUsagePercent: number;
  normalCount: number;
  warningCount: number;
  exceededCount: number;
  items: CategoryBudgetItem[];
}

export interface CreateCategoryBudgetPayload {
  categoryId: string;
  competence: string;
  plannedAmount: number;
  warningThresholdPercent?: number;
}

export interface UpdateCategoryBudgetPayload {
  plannedAmount: number;
  warningThresholdPercent?: number;
}

export interface CopyPreviousBudgetsPayload {
  targetCompetence: string;
  overwrite: boolean;
}

export interface CopyPreviousBudgetsResponse {
  sourceCompetence: string;
  targetCompetence: string;
  copiedCount: number;
  overwrittenCount: number;
  skippedCount: number;
  items: CategoryBudgetItem[];
  summary?: MonthlyBudgetsResponse | null;
}

export interface AllocationRuleData {
  id?: string | null;
  essentialPercent: number;
  wantPercent: number;
  savingsPercent: number;
  monthlyIncomeTarget?: number | null;
  isCustomized: boolean;
  updatedAt?: string | null;
}

export interface UpsertAllocationRulePayload {
  essentialPercent: number;
  wantPercent: number;
  savingsPercent: number;
  monthlyIncomeTarget?: number | null;
}

export interface AllocationBucketSummary {
  bucket: AllocationBucketValue;
  label: string;
  targetPercent: number;
  plannedAmount: number;
  realizedAmount: number;
  realizedPercentOfIncome: number;
  varianceAmount: number;
  variancePercent: number;
  status: "OnTarget" | "OverBudget" | "BelowTarget" | "NoIncomeBase" | string;
}

export interface UnclassifiedCategoryExpense {
  categoryId: string;
  categoryName: string;
  amount: number;
}

export interface AllocationSummaryResponse {
  competence: string;
  rule: AllocationRuleData;
  totalIncome: number;
  totalExpense: number;
  incomeBase: number;
  incomeBaseSource: "Actual" | "Target" | "None" | string;
  buckets: AllocationBucketSummary[];
  unclassifiedAmount: number;
  unclassifiedPercentOfIncome: number;
  unallocatedAmount?: number;
  unallocatedPercentOfIncome?: number;
  unclassifiedCategories: UnclassifiedCategoryExpense[];
}

interface AsyncSlice<T> {
  data: T | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

export interface PlanningState {
  competence: string;
  budgets: AsyncSlice<MonthlyBudgetsResponse>;
  allocationRule: AsyncSlice<AllocationRuleData>;
  allocationSummary: AsyncSlice<AllocationSummaryResponse>;
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  errors?: string[];
}

function getCurrentCompetence(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function extractApiError(err: unknown, fallback: string): string {
  if (axios.isAxiosError<ErrorResponse>(err)) {
    const errors = err.response?.data?.errors;
    if (errors && errors.length > 0) return errors[0];
  }
  return fallback;
}

function createEmptyAsync<T>(): AsyncSlice<T> {
  return { data: null, status: "idle", error: null };
}

export const initialPlanningState: PlanningState = {
  competence: getCurrentCompetence(),
  budgets: createEmptyAsync(),
  allocationRule: createEmptyAsync(),
  allocationSummary: createEmptyAsync(),
};

export const fetchMonthlyBudgets = createAsyncThunk<
  MonthlyBudgetsResponse,
  string | undefined,
  { rejectValue: string }
>("planning/fetchMonthlyBudgets", async (competence, { rejectWithValue }) => {
  try {
    const query = competence
      ? `?competence=${encodeURIComponent(competence)}`
      : "";
    const response = await api.get<ApiEnvelope<MonthlyBudgetsResponse>>(
      `api/budgets${query}`,
    );
    return response.data.data;
  } catch (err) {
    return rejectWithValue(
      extractApiError(err, "Erro ao carregar orçamentos mensais."),
    );
  }
});

export const createCategoryBudget = createAsyncThunk<
  CategoryBudgetItem,
  CreateCategoryBudgetPayload,
  { rejectValue: string }
>("planning/createCategoryBudget", async (payload, { rejectWithValue }) => {
  try {
    const response = await api.post<ApiEnvelope<CategoryBudgetItem>>(
      "api/budgets",
      payload,
    );
    return response.data.data;
  } catch (err) {
    return rejectWithValue(
      extractApiError(err, "Erro ao criar orçamento da categoria."),
    );
  }
});

export const updateCategoryBudget = createAsyncThunk<
  CategoryBudgetItem,
  { id: string; payload: UpdateCategoryBudgetPayload },
  { rejectValue: string }
>(
  "planning/updateCategoryBudget",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiEnvelope<CategoryBudgetItem>>(
        `api/budgets/${id}`,
        payload,
      );
      return response.data.data;
    } catch (err) {
      return rejectWithValue(
        extractApiError(err, "Erro ao atualizar orçamento."),
      );
    }
  },
);

export const deleteCategoryBudget = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("planning/deleteCategoryBudget", async (id, { rejectWithValue }) => {
  try {
    await api.delete<ApiEnvelope<boolean>>(`api/budgets/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(extractApiError(err, "Erro ao excluir orçamento."));
  }
});

export const copyPreviousBudgets = createAsyncThunk<
  CopyPreviousBudgetsResponse,
  CopyPreviousBudgetsPayload,
  { rejectValue: string }
>("planning/copyPreviousBudgets", async (payload, { rejectWithValue }) => {
  try {
    const response = await api.post<ApiEnvelope<CopyPreviousBudgetsResponse>>(
      "api/budgets/copy-previous",
      payload,
    );
    return response.data.data;
  } catch (err) {
    return rejectWithValue(
      extractApiError(err, "Erro ao copiar orçamentos do mês anterior."),
    );
  }
});

export const fetchAllocationRule = createAsyncThunk<
  AllocationRuleData,
  void,
  { rejectValue: string }
>("planning/fetchAllocationRule", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<ApiEnvelope<AllocationRuleData>>(
      "api/budgets/allocation-rule",
    );
    return response.data.data;
  } catch (err) {
    return rejectWithValue(
      extractApiError(err, "Erro ao carregar regra de alocação."),
    );
  }
});

export const upsertAllocationRule = createAsyncThunk<
  AllocationRuleData,
  UpsertAllocationRulePayload,
  { rejectValue: string }
>("planning/upsertAllocationRule", async (payload, { rejectWithValue }) => {
  try {
    const response = await api.put<ApiEnvelope<AllocationRuleData>>(
      "api/budgets/allocation-rule",
      payload,
    );
    return response.data.data;
  } catch (err) {
    return rejectWithValue(
      extractApiError(err, "Erro ao salvar regra de alocação."),
    );
  }
});

export const fetchAllocationSummary = createAsyncThunk<
  AllocationSummaryResponse,
  string | undefined,
  { rejectValue: string }
>(
  "planning/fetchAllocationSummary",
  async (competence, { rejectWithValue }) => {
    try {
      const query = competence
        ? `?competence=${encodeURIComponent(competence)}`
        : "";
      const response = await api.get<ApiEnvelope<AllocationSummaryResponse>>(
        `api/budgets/allocation-rule/summary${query}`,
      );
      return response.data.data;
    } catch (err) {
      return rejectWithValue(
        extractApiError(err, "Erro ao carregar resumo 50/30/20."),
      );
    }
  },
);

const planningSlice = createSlice({
  name: "planning",
  initialState: initialPlanningState,
  reducers: {
    setPlanningCompetence(state, action: PayloadAction<string>) {
      state.competence = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout, () => ({
        ...initialPlanningState,
        competence: getCurrentCompetence(),
      }))
      .addCase(fetchMonthlyBudgets.pending, (state) => {
        state.budgets.status = "loading";
        state.budgets.error = null;
      })
      .addCase(fetchMonthlyBudgets.fulfilled, (state, action) => {
        state.budgets.status = "succeeded";
        state.budgets.data = action.payload;
      })
      .addCase(fetchMonthlyBudgets.rejected, (state, action) => {
        state.budgets.status = "failed";
        state.budgets.error =
          action.payload ?? "Erro ao carregar orçamentos mensais.";
      })
      .addCase(fetchAllocationRule.pending, (state) => {
        state.allocationRule.status = "loading";
        state.allocationRule.error = null;
      })
      .addCase(fetchAllocationRule.fulfilled, (state, action) => {
        state.allocationRule.status = "succeeded";
        state.allocationRule.data = action.payload;
      })
      .addCase(fetchAllocationRule.rejected, (state, action) => {
        state.allocationRule.status = "failed";
        state.allocationRule.error =
          action.payload ?? "Erro ao carregar regra de alocação.";
      })
      .addCase(copyPreviousBudgets.fulfilled, (state, action) => {
        if (action.payload.summary) {
          state.budgets.data = action.payload.summary;
          state.budgets.status = "succeeded";
          state.budgets.error = null;
        }
      })
      .addCase(upsertAllocationRule.fulfilled, (state, action) => {
        state.allocationRule.data = action.payload;
        state.allocationRule.status = "succeeded";
      })
      .addCase(fetchAllocationSummary.pending, (state) => {
        state.allocationSummary.status = "loading";
        state.allocationSummary.error = null;
      })
      .addCase(fetchAllocationSummary.fulfilled, (state, action) => {
        state.allocationSummary.status = "succeeded";
        state.allocationSummary.data = action.payload;
        state.allocationRule.data = action.payload.rule;
        state.allocationRule.status = "succeeded";
      })
      .addCase(fetchAllocationSummary.rejected, (state, action) => {
        state.allocationSummary.status = "failed";
        state.allocationSummary.error =
          action.payload ?? "Erro ao carregar resumo 50/30/20.";
      });
  },
});

export const { setPlanningCompetence } = planningSlice.actions;

export default planningSlice.reducer;
