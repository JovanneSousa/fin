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
  type CopyPreviousBudgetsPayload,
  type CreateCategoryBudgetPayload,
  type UpdateCategoryBudgetPayload,
  type UpsertAllocationRulePayload,
} from "../Store/reducers/planning";
import { getCategories, updateCategoria } from "../Store/reducers/categories";
import type { CategoriaFormData } from "../validations/categoriaSchema";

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
    async (payload: CreateCategoryBudgetPayload) => {
      const res = await dispatch(createCategoryBudget(payload));
      if (createCategoryBudget.fulfilled.match(res)) {
        await dispatch(fetchMonthlyBudgets(payload.competence));
      }
      return res;
    },
    [dispatch],
  );

  const editBudget = useCallback(
    async (
      id: string,
      payload: UpdateCategoryBudgetPayload,
      competence: string,
    ) => {
      const res = await dispatch(updateCategoryBudget({ id, payload }));
      if (updateCategoryBudget.fulfilled.match(res)) {
        await dispatch(fetchMonthlyBudgets(competence));
      }
      return res;
    },
    [dispatch],
  );

  const removeBudget = useCallback(
    async (id: string, competence: string) => {
      const res = await dispatch(deleteCategoryBudget(id));
      if (deleteCategoryBudget.fulfilled.match(res)) {
        await dispatch(fetchMonthlyBudgets(competence));
      }
      return res;
    },
    [dispatch],
  );

  const copyBudgetsFromPrevious = useCallback(
    async (payload: CopyPreviousBudgetsPayload) => {
      const res = await dispatch(copyPreviousBudgets(payload));
      if (copyPreviousBudgets.fulfilled.match(res)) {
        await dispatch(fetchMonthlyBudgets(payload.targetCompetence));
      }
      return res;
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
    async (payload: UpsertAllocationRulePayload, competence: string) => {
      const res = await dispatch(upsertAllocationRule(payload));
      if (upsertAllocationRule.fulfilled.match(res)) {
        await dispatch(fetchAllocationSummary(competence));
      }
      return res;
    },
    [dispatch],
  );

  const classifyCategoryBucket = useCallback(
    async (
      categoryId: string,
      bucket: number | null,
      competence: string,
    ) => {
      const payload = {
        allocationBucket: bucket,
        clearAllocationBucket: bucket === null,
      } as unknown as CategoriaFormData;

      const res = await dispatch(
        updateCategoria({ categoria: payload, id: categoryId }),
      );
      if (updateCategoria.fulfilled.match(res)) {
        await Promise.all([
          dispatch(getCategories()),
          dispatch(fetchAllocationSummary(competence)),
          dispatch(fetchMonthlyBudgets(competence)),
        ]);
      }
      return res;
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
    classifyCategoryBucket,
  };
}
