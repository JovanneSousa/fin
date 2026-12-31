import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootReducer } from "../Store";
import {
  fetchCalendarReport,
  fetchCashFlowForecast,
  fetchComparativeReport,
  fetchFinancialHealth,
  fetchNetWorth,
  recalculateCurrentSnapshot,
  type ComparativeQueryParams,
} from "../Store/reducers/reports";

export const useReports = () => {
  const dispatch = useDispatch<AppDispatch>();
  const state = useSelector((root: RootReducer) => root.reports);

  const loadNetWorth = useCallback(
    (months = 12) => dispatch(fetchNetWorth(months)),
    [dispatch],
  );

  const recalculateSnapshot = useCallback(
    async (months = 12): Promise<{ ok: true } | { ok: false; error: string }> => {
      const res = await dispatch(recalculateCurrentSnapshot());
      if (recalculateCurrentSnapshot.fulfilled.match(res)) {
        void dispatch(fetchNetWorth(months));
        return { ok: true };
      }
      return {
        ok: false,
        error:
          (typeof res.payload === "string" && res.payload) ||
          "Não foi possível atualizar o snapshot patrimonial.",
      };
    },
    [dispatch],
  );

  const loadForecast = useCallback(
    (months = 6, walletId?: string) =>
      dispatch(fetchCashFlowForecast({ months, walletId })),
    [dispatch],
  );

  const loadHealth = useCallback(
    (competence?: string) => dispatch(fetchFinancialHealth(competence)),
    [dispatch],
  );

  const loadCalendar = useCallback(
    (year: number, month: number, walletId?: string, creditCardId?: string) =>
      dispatch(fetchCalendarReport({ year, month, walletId, creditCardId })),
    [dispatch],
  );

  const loadComparative = useCallback(
    (params?: ComparativeQueryParams) =>
      dispatch(fetchComparativeReport(params)),
    [dispatch],
  );

  return {
    ...state,
    loadNetWorth,
    recalculateSnapshot,
    loadForecast,
    loadHealth,
    loadCalendar,
    loadComparative,
  };
};

export default useReports;
