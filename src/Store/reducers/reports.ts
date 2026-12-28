import {
  createAsyncThunk,
  createSlice,
  isFulfilled,
  isPending,
  isRejected,
} from "@reduxjs/toolkit";
import axios from "axios";
import api from "../../Services/api";
import type { ErrorResponse } from "./categories";
import { logout } from "./auth";

export type AccountingRegime = 0 | 1; // 0 = Accrual, 1 = Cash

export interface MonthlySnapshotItem {
  competence: string;
  totalCash: number;
  availableCash: number;
  reservedCash: number;
  investmentsTotal: number;
  creditCardPassives: number;
  activeDebtsTotal: number;
  netWorth: number;
  totalIncome: number;
  totalExpense: number;
  savingsAmount: number;
  savingsRate: number;
  calculatedAt: string;
}

export interface LiquidityDistributionItem {
  key: string;
  label: string;
  amount: number;
  percentage: number;
  isLiability: boolean;
}

export interface WalletNetWorthBreakdown {
  walletId: string;
  name: string;
  type: number;
  realBalance: number;
  reservedBalance: number;
  availableBalance: number;
}

export interface NetWorthReport {
  totalCash: number;
  availableCash: number;
  reservedCash: number;
  investmentsTotal: number;
  creditCardPassives: number;
  activeDebtsTotal: number;
  netWorth: number;
  liquidityDistribution: LiquidityDistributionItem[];
  walletBreakdown: WalletNetWorthBreakdown[];
  history: MonthlySnapshotItem[];
}

export interface CashFlowForecastMonth {
  competence: string;
  openingBalance: number;
  scheduledIncome: number;
  projectedRecurringIncome: number;
  totalInflows: number;
  scheduledExpense: number;
  invoicesDue: number;
  projectedRecurringExpense: number;
  totalOutflows: number;
  netFlow: number;
  closingBalance: number;
  isNegativeRisk: boolean;
}

export interface CashFlowForecastReport {
  horizonMonths: number;
  walletId?: string | null;
  openingBalance: number;
  lowestProjectedBalance: number;
  hasNegativeBalanceRisk: boolean;
  firstNegativeMonth?: string | null;
  months: CashFlowForecastMonth[];
}

export interface FinancialHealthReport {
  competence: string;
  totalIncome: number;
  totalExpense: number;
  fixedExpenses: number;
  variableExpenses: number;
  fixedExpenseRatio: number;
  committedIncomeRatio: number;
  savingsAmount: number;
  savingsRate: number;
  healthStatus: "Healthy" | "Attention" | "Critical" | string;
  insights: string[];
}

export interface CalendarEventItem {
  id: string;
  eventType: "PendingTransaction" | "InvoiceDue" | "ProjectedRecurrence" | string;
  title: string;
  amount: number;
  isInflow: boolean;
  date: string;
  status: string;
  categoryName?: string | null;
  walletName?: string | null;
  creditCardName?: string | null;
}

export interface CalendarDay {
  date: string;
  day: number;
  totalInflows: number;
  totalOutflows: number;
  events: CalendarEventItem[];
}

export interface CalendarReport {
  year: number;
  month: number;
  competence: string;
  totalInflows: number;
  totalOutflows: number;
  days: CalendarDay[];
}

export interface ComparativeMonthlyPoint {
  competence: string;
  income: number;
  expense: number;
  netResult: number;
  incomeVariationPercent?: number | null;
  expenseVariationPercent?: number | null;
}

export interface CategoryDreItem {
  categoryId: string;
  categoryName: string;
  type: number; // 0 = Renda, 1 = Despesa
  amount: number;
  sharePercent: number;
}

export interface PeriodComparisonSummary {
  previousStartDate: string;
  previousEndDate: string;
  previousIncome: number;
  previousExpense: number;
  previousNetResult: number;
  incomeChangePercent?: number | null;
  expenseChangePercent?: number | null;
}

export interface ComparativeReport {
  startDate: string;
  endDate: string;
  regime: AccountingRegime;
  totalIncome: number;
  totalExpense: number;
  netResult: number;
  previousPeriod: PeriodComparisonSummary;
  monthlySeries: ComparativeMonthlyPoint[];
  categoryDre: CategoryDreItem[];
}

export interface ComparativeQueryParams {
  startDate?: string;
  endDate?: string;
  regime?: AccountingRegime;
  walletId?: string;
  creditCardId?: string;
  categoryId?: string;
}

interface ReportsState {
  netWorth: NetWorthReport | null;
  netWorthStatus: "idle" | "loading" | "succeeded" | "failed";
  netWorthError: string | null;

  forecast: CashFlowForecastReport | null;
  forecastStatus: "idle" | "loading" | "succeeded" | "failed";
  forecastError: string | null;

  health: FinancialHealthReport | null;
  healthStatus: "idle" | "loading" | "succeeded" | "failed";
  healthError: string | null;

  calendar: CalendarReport | null;
  calendarStatus: "idle" | "loading" | "succeeded" | "failed";
  calendarError: string | null;

  comparative: ComparativeReport | null;
  comparativeStatus: "idle" | "loading" | "succeeded" | "failed";
  comparativeError: string | null;

  recalculating: boolean;
}

const initialState: ReportsState = {
  netWorth: null,
  netWorthStatus: "idle",
  netWorthError: null,

  forecast: null,
  forecastStatus: "idle",
  forecastError: null,

  health: null,
  healthStatus: "idle",
  healthError: null,

  calendar: null,
  calendarStatus: "idle",
  calendarError: null,

  comparative: null,
  comparativeStatus: "idle",
  comparativeError: null,

  recalculating: false,
};

const extractError = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ErrorResponse | undefined;
    if (data?.errors?.length) return data.errors[0];
  }
  return fallback;
};

export const fetchNetWorth = createAsyncThunk<
  NetWorthReport,
  number | void,
  { rejectValue: string }
>("reports/fetchNetWorth", async (months, { rejectWithValue }) => {
  try {
    const query = months ? `?months=${months}` : "";
    const response = await api.get<{ success: boolean; data: NetWorthReport }>(
      `api/reports/net-worth${query}`,
    );
    return response.data.data;
  } catch (error) {
    return rejectWithValue(
      extractError(error, "Não foi possível carregar o patrimônio líquido."),
    );
  }
});

export const recalculateCurrentSnapshot = createAsyncThunk<
  MonthlySnapshotItem,
  string | void,
  { rejectValue: string }
>("reports/recalculateSnapshot", async (competence, { rejectWithValue }) => {
  try {
    const query = competence ? `?competence=${encodeURIComponent(competence)}` : "";
    const response = await api.post<{
      success: boolean;
      data: MonthlySnapshotItem;
    }>(`api/reports/snapshots/recalculate${query}`);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(
      extractError(error, "Erro ao recalcular snapshot mensal."),
    );
  }
});

export const fetchCashFlowForecast = createAsyncThunk<
  CashFlowForecastReport,
  { months?: number; walletId?: string } | void,
  { rejectValue: string }
>("reports/fetchCashFlowForecast", async (params, { rejectWithValue }) => {
  try {
    const search = new URLSearchParams();
    if (params?.months) search.set("months", String(params.months));
    if (params?.walletId) search.set("walletId", params.walletId);
    const qs = search.toString();
    const response = await api.get<{
      success: boolean;
      data: CashFlowForecastReport;
    }>(`api/reports/cash-flow-forecast${qs ? `?${qs}` : ""}`);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(
      extractError(error, "Não foi possível carregar o fluxo projetado."),
    );
  }
});

export const fetchFinancialHealth = createAsyncThunk<
  FinancialHealthReport,
  string | void,
  { rejectValue: string }
>("reports/fetchFinancialHealth", async (competence, { rejectWithValue }) => {
  try {
    const query = competence ? `?competence=${encodeURIComponent(competence)}` : "";
    const response = await api.get<{
      success: boolean;
      data: FinancialHealthReport;
    }>(`api/reports/financial-health${query}`);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(
      extractError(error, "Não foi possível carregar a saúde financeira."),
    );
  }
});

export const fetchCalendarReport = createAsyncThunk<
  CalendarReport,
  { year: number; month: number; walletId?: string; creditCardId?: string },
  { rejectValue: string }
>("reports/fetchCalendar", async (params, { rejectWithValue }) => {
  try {
    const search = new URLSearchParams({
      year: String(params.year),
      month: String(params.month),
    });
    if (params.walletId) search.set("walletId", params.walletId);
    if (params.creditCardId) search.set("creditCardId", params.creditCardId);
    const response = await api.get<{ success: boolean; data: CalendarReport }>(
      `api/reports/calendar?${search.toString()}`,
    );
    return response.data.data;
  } catch (error) {
    return rejectWithValue(
      extractError(error, "Não foi possível carregar o calendário financeiro."),
    );
  }
});

export const fetchComparativeReport = createAsyncThunk<
  ComparativeReport,
  ComparativeQueryParams | void,
  { rejectValue: string }
>("reports/fetchComparative", async (params, { rejectWithValue }) => {
  try {
    const search = new URLSearchParams();
    if (params?.startDate) search.set("startDate", params.startDate);
    if (params?.endDate) search.set("endDate", params.endDate);
    if (params?.regime !== undefined) search.set("regime", String(params.regime));
    if (params?.walletId) search.set("walletId", params.walletId);
    if (params?.creditCardId) search.set("creditCardId", params.creditCardId);
    if (params?.categoryId) search.set("categoryId", params.categoryId);
    const qs = search.toString();
    const response = await api.get<{
      success: boolean;
      data: ComparativeReport;
    }>(`api/reports/comparative${qs ? `?${qs}` : ""}`);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(
      extractError(error, "Não foi possível carregar o relatório comparativo."),
    );
  }
});

const reportsSlice = createSlice({
  name: "reports",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNetWorth.pending, (state) => {
        state.netWorthStatus = "loading";
        state.netWorthError = null;
      })
      .addCase(fetchNetWorth.fulfilled, (state, action) => {
        state.netWorthStatus = "succeeded";
        state.netWorth = action.payload;
      })
      .addCase(fetchNetWorth.rejected, (state, action) => {
        state.netWorthStatus = "failed";
        state.netWorthError = action.payload ?? "Erro ao carregar patrimônio.";
      })
      .addCase(fetchCashFlowForecast.pending, (state) => {
        state.forecastStatus = "loading";
        state.forecastError = null;
      })
      .addCase(fetchCashFlowForecast.fulfilled, (state, action) => {
        state.forecastStatus = "succeeded";
        state.forecast = action.payload;
      })
      .addCase(fetchCashFlowForecast.rejected, (state, action) => {
        state.forecastStatus = "failed";
        state.forecastError =
          action.payload ?? "Erro ao carregar fluxo projetado.";
      })
      .addCase(fetchFinancialHealth.pending, (state) => {
        state.healthStatus = "loading";
        state.healthError = null;
      })
      .addCase(fetchFinancialHealth.fulfilled, (state, action) => {
        state.healthStatus = "succeeded";
        state.health = action.payload;
      })
      .addCase(fetchFinancialHealth.rejected, (state, action) => {
        state.healthStatus = "failed";
        state.healthError =
          action.payload ?? "Erro ao carregar saúde financeira.";
      })
      .addCase(fetchCalendarReport.pending, (state) => {
        state.calendarStatus = "loading";
        state.calendarError = null;
      })
      .addCase(fetchCalendarReport.fulfilled, (state, action) => {
        state.calendarStatus = "succeeded";
        state.calendar = action.payload;
      })
      .addCase(fetchCalendarReport.rejected, (state, action) => {
        state.calendarStatus = "failed";
        state.calendarError = action.payload ?? "Erro ao carregar calendário.";
      })
      .addCase(fetchComparativeReport.pending, (state) => {
        state.comparativeStatus = "loading";
        state.comparativeError = null;
      })
      .addCase(fetchComparativeReport.fulfilled, (state, action) => {
        state.comparativeStatus = "succeeded";
        state.comparative = action.payload;
      })
      .addCase(fetchComparativeReport.rejected, (state, action) => {
        state.comparativeStatus = "failed";
        state.comparativeError =
          action.payload ?? "Erro ao carregar comparativo.";
      })
      .addCase(logout, () => initialState)
      .addMatcher(isPending(recalculateCurrentSnapshot), (state) => {
        state.recalculating = true;
      })
      .addMatcher(isFulfilled(recalculateCurrentSnapshot), (state) => {
        state.recalculating = false;
      })
      .addMatcher(isRejected(recalculateCurrentSnapshot), (state) => {
        state.recalculating = false;
      });
  },
});

export default reportsSlice.reducer;
