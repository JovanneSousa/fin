import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootReducer } from "../Store";
import {
  copyPreviousBudgets,
  createCategoryBudget,
  deleteCategoryBudget,
  fetchAllocationRule,
  fetchAllocationSummary,
  fetchMonthlyBudgets,
  setPlanningCompetence,
  updateCategoryBudget,
  upsertAllocationRule,
  type AllocationRuleData,
  type CategoryBudgetItem,
  type CopyPreviousBudgetsPayload,
  type CopyPreviousBudgetsResponse,
  type CreateCategoryBudgetPayload,
  type UpdateCategoryBudgetPayload,
  type UpsertAllocationRulePayload,
} from "../Store/reducers/planning";

export type PlanningMutationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export default function usePlanning() {
  const dispatch = useDispatch<AppDispatch>();
  const state = useSelector((root: RootReducer) => root.planning);

  const changeCompetence = useCallback(
    (competence: string) => {
      dispatch(setPlanningCompetence(competence));
    },
    [dispatch],
  );

  const loadBudgets = useCallback(
    (competence?: string) => dispatch(fetchMonthlyBudgets(competence)),
    [dispatch],
  );

  const addBudget = useCallback(
    async (
      payload: CreateCategoryBudgetPayload,
    ): Promise<PlanningMutationResult<CategoryBudgetItem>> => {
      const res = await dispatch(createCategoryBudget(payload));
      if (createCategoryBudget.fulfilled.match(res)) {
        await dispatch(fetchMonthlyBudgets(payload.competence));
        return { ok: true, data: res.payload };
      }
      return {
        ok: false,
        error: res.payload ?? "Erro ao criar orçamento.",
      };
    },
    [dispatch],
  );

  const editBudget = useCallback(
    async (
      id: string,
      payload: UpdateCategoryBudgetPayload,
      competence: string,
    ): Promise<PlanningMutationResult<CategoryBudgetItem>> => {
      const res = await dispatch(updateCategoryBudget({ id, payload }));
      if (updateCategoryBudget.fulfilled.match(res)) {
        await dispatch(fetchMonthlyBudgets(competence));
        return { ok: true, data: res.payload };
      }
      return {
        ok: false,
        error: res.payload ?? "Erro ao atualizar orçamento.",
      };
    },
    [dispatch],
  );

  const removeBudget = useCallback(
    async (
      id: string,
      competence: string,
    ): Promise<PlanningMutationResult<string>> => {
      const res = await dispatch(deleteCategoryBudget(id));
      if (deleteCategoryBudget.fulfilled.match(res)) {
        await dispatch(fetchMonthlyBudgets(competence));
        return { ok: true, data: res.payload };
      }
      return {
        ok: false,
        error: res.payload ?? "Erro ao excluir orçamento.",
      };
    },
    [dispatch],
  );

  const copyBudgetsFromPrevious = useCallback(
    async (
      payload: CopyPreviousBudgetsPayload,
    ): Promise<PlanningMutationResult<CopyPreviousBudgetsResponse>> => {
      const res = await dispatch(copyPreviousBudgets(payload));
      if (copyPreviousBudgets.fulfilled.match(res)) {
        if (!res.payload.summary) {
          await dispatch(fetchMonthlyBudgets(payload.targetCompetence));
        }
        return { ok: true, data: res.payload };
      }
      return {
        ok: false,
        error: res.payload ?? "Não foi possível copiar o mês anterior.",
      };
    },
    [dispatch],
  );

  const loadAllocationRule = useCallback(
    () => dispatch(fetchAllocationRule()),
    [dispatch],
  );

  const loadAllocationSummary = useCallback(
    (competence?: string) => dispatch(fetchAllocationSummary(competence)),
    [dispatch],
  );

  const saveAllocationRule = useCallback(
    async (
      payload: UpsertAllocationRulePayload,
      competence: string,
    ): Promise<PlanningMutationResult<AllocationRuleData>> => {
      const res = await dispatch(upsertAllocationRule(payload));
      if (upsertAllocationRule.fulfilled.match(res)) {
        await dispatch(fetchAllocationSummary(competence));
        return { ok: true, data: res.payload };
      }
      return {
        ok: false,
        error: res.payload ?? "Erro ao salvar regra de alocação.",
      };
    },
    [dispatch],
  );

  return {
    ...state,
    changeCompetence,
    loadBudgets,
    addBudget,
    editBudget,
    removeBudget,
    copyBudgetsFromPrevious,
    loadAllocationRule,
    loadAllocationSummary,
    saveAllocationRule,
  };
}
