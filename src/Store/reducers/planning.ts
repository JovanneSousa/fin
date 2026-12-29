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

export const GoalLinkType = {
  Manual: 1,
  Wallet: 2,
  WalletReserve: 3,
} as const;
export type GoalLinkTypeValue =
  (typeof GoalLinkType)[keyof typeof GoalLinkType];

export const GoalStatus = {
  Active: 1,
  Paused: 2,
  Completed: 3,
  Archived: 4,
} as const;
export type GoalStatusValue = (typeof GoalStatus)[keyof typeof GoalStatus];

export const GoalPaceStatus = {
  Ahead: 1,
  OnTrack: 2,
  Behind: 3,
  Completed: 4,
  Overdue: 5,
} as const;
export type GoalPaceStatusValue =
  (typeof GoalPaceStatus)[keyof typeof GoalPaceStatus];

export const GoalContributionType = {
  Deposit: 1,
  Withdrawal: 2,
} as const;
export type GoalContributionTypeValue =
  (typeof GoalContributionType)[keyof typeof GoalContributionType];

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
  unclassifiedCategories: UnclassifiedCategoryExpense[];
}

export interface GoalContributionItem {
  id: string;
  goalId: string;
  type: GoalContributionTypeValue;
  amount: number;
  date: string;
  notes?: string | null;
  createdAt: string;
}

export interface FinancialGoalItem {
  id: string;
  name: string;
  nickname?: string | null;
  description?: string | null;
  targetAmount: number;
  currentAmount: number;
  remainingAmount: number;
  progressPercent: number;
  startDate: string;
  targetDate?: string | null;
  remainingDays?: number | null;
  suggestedMonthlyContribution?: number | null;
  paceStatus: GoalPaceStatusValue;
  linkType: GoalLinkTypeValue;
  walletId?: string | null;
  walletName?: string | null;
  walletReserveId?: string | null;
  walletReserveName?: string | null;
  corId?: string | null;
  corUrl?: string | null;
  iconId?: string | null;
  iconUrl?: string | null;
  status: GoalStatusValue;
  createdAt: string;
  updatedAt: string;
  contributions?: GoalContributionItem[] | null;
}

export interface FinancialGoalsSummaryResponse {
  totalGoals: number;
  activeCount: number;
  completedCount: number;
  overdueCount: number;
  totalTargetAmount: number;
  totalCurrentAmount: number;
  overallProgressPercent: number;
  items: FinancialGoalItem[];
}

export interface CreateFinancialGoalPayload {
  name: string;
  nickname?: string | null;
  description?: string | null;
  targetAmount: number;
  initialAmount?: number;
  startDate?: string | null;
  targetDate?: string | null;
  linkType: GoalLinkTypeValue;
  walletId?: string | null;
  walletReserveId?: string | null;
  corId?: string | null;
  iconId?: string | null;
}

export interface UpdateFinancialGoalPayload {
  name: string;
  nickname?: string | null;
  description?: string | null;
  targetAmount: number;
  startDate?: string | null;
  targetDate?: string | null;
  linkType: GoalLinkTypeValue;
  walletId?: string | null;
  walletReserveId?: string | null;
  corId?: string | null;
  iconId?: string | null;
  status?: GoalStatusValue;
}

export interface GoalContributionPayload {
  amount: number;
  date?: string | null;
  notes?: string | null;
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
  goals: AsyncSlice<FinancialGoalsSummaryResponse>;
  selectedGoal: AsyncSlice<FinancialGoalItem>;
  mutationStatus: "idle" | "loading" | "succeeded" | "failed";
  mutationError: string | null;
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
  goals: createEmptyAsync(),
  selectedGoal: createEmptyAsync(),
  mutationStatus: "idle",
  mutationError: null,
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

export const fetchGoals = createAsyncThunk<
  FinancialGoalsSummaryResponse,
  { status?: GoalStatusValue; linkType?: GoalLinkTypeValue } | undefined,
  { rejectValue: string }
>("planning/fetchGoals", async (filters, { rejectWithValue }) => {
  try {
    const params = new URLSearchParams();
    if (filters?.status !== undefined)
      params.set("status", String(filters.status));
    if (filters?.linkType !== undefined)
      params.set("linkType", String(filters.linkType));
    const qs = params.toString();
    const response = await api.get<ApiEnvelope<FinancialGoalsSummaryResponse>>(
      `api/goals${qs ? `?${qs}` : ""}`,
    );
    return response.data.data;
  } catch (err) {
    return rejectWithValue(
      extractApiError(err, "Erro ao carregar metas financeiras."),
    );
  }
});

export const fetchGoalById = createAsyncThunk<
  FinancialGoalItem,
  string,
  { rejectValue: string }
>("planning/fetchGoalById", async (id, { rejectWithValue }) => {
  try {
    const response = await api.get<ApiEnvelope<FinancialGoalItem>>(
      `api/goals/${id}`,
    );
    return response.data.data;
  } catch (err) {
    return rejectWithValue(
      extractApiError(err, "Erro ao carregar detalhes da meta."),
    );
  }
});

export const createGoal = createAsyncThunk<
  FinancialGoalItem,
  CreateFinancialGoalPayload,
  { rejectValue: string }
>("planning/createGoal", async (payload, { rejectWithValue }) => {
  try {
    const response = await api.post<ApiEnvelope<FinancialGoalItem>>(
      "api/goals",
      payload,
    );
    return response.data.data;
  } catch (err) {
    return rejectWithValue(
      extractApiError(err, "Erro ao criar meta financeira."),
    );
  }
});

export const updateGoal = createAsyncThunk<
  FinancialGoalItem,
  { id: string; payload: UpdateFinancialGoalPayload },
  { rejectValue: string }
>("planning/updateGoal", async ({ id, payload }, { rejectWithValue }) => {
  try {
    const response = await api.put<ApiEnvelope<FinancialGoalItem>>(
      `api/goals/${id}`,
      payload,
    );
    return response.data.data;
  } catch (err) {
    return rejectWithValue(
      extractApiError(err, "Erro ao atualizar meta financeira."),
    );
  }
});

export const deleteGoal = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("planning/deleteGoal", async (id, { rejectWithValue }) => {
  try {
    await api.delete<ApiEnvelope<boolean>>(`api/goals/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(
      extractApiError(err, "Erro ao excluir meta financeira."),
    );
  }
});

export const contributeGoal = createAsyncThunk<
  FinancialGoalItem,
  { id: string; payload: GoalContributionPayload },
  { rejectValue: string }
>("planning/contributeGoal", async ({ id, payload }, { rejectWithValue }) => {
  try {
    const response = await api.post<ApiEnvelope<FinancialGoalItem>>(
      `api/goals/${id}/contribute`,
      payload,
    );
    return response.data.data;
  } catch (err) {
    return rejectWithValue(extractApiError(err, "Erro ao registrar aporte."));
  }
});

export const withdrawGoal = createAsyncThunk<
  FinancialGoalItem,
  { id: string; payload: GoalContributionPayload },
  { rejectValue: string }
>("planning/withdrawGoal", async ({ id, payload }, { rejectWithValue }) => {
  try {
    const response = await api.post<ApiEnvelope<FinancialGoalItem>>(
      `api/goals/${id}/withdraw`,
      payload,
    );
    return response.data.data;
  } catch (err) {
    return rejectWithValue(extractApiError(err, "Erro ao registrar resgate."));
  }
});

export const deleteGoalContribution = createAsyncThunk<
  FinancialGoalItem,
  { goalId: string; contributionId: string },
  { rejectValue: string }
>(
  "planning/deleteGoalContribution",
  async ({ goalId, contributionId }, { rejectWithValue }) => {
    try {
      const response = await api.delete<ApiEnvelope<FinancialGoalItem>>(
        `api/goals/${goalId}/contributions/${contributionId}`,
      );
      return response.data.data;
    } catch (err) {
      return rejectWithValue(
        extractApiError(err, "Erro ao excluir movimentação da meta."),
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
    clearSelectedGoal(state) {
      state.selectedGoal = createEmptyAsync();
    },
    clearPlanningMutationError(state) {
      state.mutationError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout, () => ({
        ...initialPlanningState,
        competence: getCurrentCompetence(),
      }))
      // Budgets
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
      // Allocation Rule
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
      .addCase(upsertAllocationRule.fulfilled, (state, action) => {
        state.allocationRule.data = action.payload;
        state.allocationRule.status = "succeeded";
        state.mutationStatus = "succeeded";
      })
      // Allocation Summary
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
      })
      // Goals list
      .addCase(fetchGoals.pending, (state) => {
        state.goals.status = "loading";
        state.goals.error = null;
      })
      .addCase(fetchGoals.fulfilled, (state, action) => {
        state.goals.status = "succeeded";
        state.goals.data = action.payload;
      })
      .addCase(fetchGoals.rejected, (state, action) => {
        state.goals.status = "failed";
        state.goals.error =
          action.payload ?? "Erro ao carregar metas financeiras.";
      })
      // Goal Detail
      .addCase(fetchGoalById.pending, (state) => {
        state.selectedGoal.status = "loading";
        state.selectedGoal.error = null;
      })
      .addCase(fetchGoalById.fulfilled, (state, action) => {
        state.selectedGoal.status = "succeeded";
        state.selectedGoal.data = action.payload;
      })
      .addCase(fetchGoalById.rejected, (state, action) => {
        state.selectedGoal.status = "failed";
        state.selectedGoal.error =
          action.payload ?? "Erro ao carregar detalhes da meta.";
      })
      // Goal mutations that return updated Goal detail
      .addCase(contributeGoal.fulfilled, (state, action) => {
        state.selectedGoal.data = action.payload;
        state.selectedGoal.status = "succeeded";
        state.mutationStatus = "succeeded";
      })
      .addCase(withdrawGoal.fulfilled, (state, action) => {
        state.selectedGoal.data = action.payload;
        state.selectedGoal.status = "succeeded";
        state.mutationStatus = "succeeded";
      })
      .addCase(deleteGoalContribution.fulfilled, (state, action) => {
        state.selectedGoal.data = action.payload;
        state.selectedGoal.status = "succeeded";
        state.mutationStatus = "succeeded";
      })
      .addCase(deleteGoal.fulfilled, (state, action) => {
        if (state.selectedGoal.data?.id === action.payload) {
          state.selectedGoal = createEmptyAsync();
        }
        state.mutationStatus = "succeeded";
      });
  },
});

export const {
  setPlanningCompetence,
  clearSelectedGoal,
  clearPlanningMutationError,
} = planningSlice.actions;

export default planningSlice.reducer;
