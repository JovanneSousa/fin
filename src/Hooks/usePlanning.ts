import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootReducer } from "../Store";
import {
  clearSelectedGoal,
  contributeGoal,
  copyPreviousBudgets,
  createCategoryBudget,
  createGoal,
  deleteCategoryBudget,
  deleteGoal,
  deleteGoalContribution,
  fetchAllocationRule,
  fetchAllocationSummary,
  fetchGoalById,
  fetchGoals,
  fetchMonthlyBudgets,
  setPlanningCompetence,
  updateCategoryBudget,
  updateGoal,
  upsertAllocationRule,
  withdrawGoal,
  type CopyPreviousBudgetsPayload,
  type CreateCategoryBudgetPayload,
  type CreateFinancialGoalPayload,
  type GoalContributionPayload,
  type GoalLinkTypeValue,
  type GoalStatusValue,
  type UpdateCategoryBudgetPayload,
  type UpdateFinancialGoalPayload,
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

  const loadGoals = useCallback(
    (filters?: { status?: GoalStatusValue; linkType?: GoalLinkTypeValue }) =>
      dispatch(fetchGoals(filters)),
    [dispatch],
  );

  const loadGoalDetail = useCallback(
    (id: string) => dispatch(fetchGoalById(id)),
    [dispatch],
  );

  const resetSelectedGoal = useCallback(
    () => dispatch(clearSelectedGoal()),
    [dispatch],
  );

  const addGoal = useCallback(
    async (
      payload: CreateFinancialGoalPayload,
      filters?: { status?: GoalStatusValue },
    ) => {
      const res = await dispatch(createGoal(payload));
      if (createGoal.fulfilled.match(res)) {
        await dispatch(fetchGoals(filters));
      }
      return res;
    },
    [dispatch],
  );

  const editGoal = useCallback(
    async (
      id: string,
      payload: UpdateFinancialGoalPayload,
      filters?: { status?: GoalStatusValue },
    ) => {
      const res = await dispatch(updateGoal({ id, payload }));
      if (updateGoal.fulfilled.match(res)) {
        await Promise.all([
          dispatch(fetchGoals(filters)),
          dispatch(fetchGoalById(id)),
        ]);
      }
      return res;
    },
    [dispatch],
  );

  const removeGoal = useCallback(
    async (id: string, filters?: { status?: GoalStatusValue }) => {
      const res = await dispatch(deleteGoal(id));
      if (deleteGoal.fulfilled.match(res)) {
        await dispatch(fetchGoals(filters));
      }
      return res;
    },
    [dispatch],
  );

  const addGoalContribution = useCallback(
    async (
      id: string,
      payload: GoalContributionPayload,
      filters?: { status?: GoalStatusValue },
    ) => {
      const res = await dispatch(contributeGoal({ id, payload }));
      if (contributeGoal.fulfilled.match(res)) {
        await dispatch(fetchGoals(filters));
      }
      return res;
    },
    [dispatch],
  );

  const addGoalWithdrawal = useCallback(
    async (
      id: string,
      payload: GoalContributionPayload,
      filters?: { status?: GoalStatusValue },
    ) => {
      const res = await dispatch(withdrawGoal({ id, payload }));
      if (withdrawGoal.fulfilled.match(res)) {
        await dispatch(fetchGoals(filters));
      }
      return res;
    },
    [dispatch],
  );

  const removeGoalContribution = useCallback(
    async (
      goalId: string,
      contributionId: string,
      filters?: { status?: GoalStatusValue },
    ) => {
      const res = await dispatch(
        deleteGoalContribution({ goalId, contributionId }),
      );
      if (deleteGoalContribution.fulfilled.match(res)) {
        await dispatch(fetchGoals(filters));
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
    loadGoals,
    loadGoalDetail,
    resetSelectedGoal,
    addGoal,
    editGoal,
    removeGoal,
    addGoalContribution,
    addGoalWithdrawal,
    removeGoalContribution,
  };
}
