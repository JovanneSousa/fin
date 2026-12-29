import {
  AllocationBucket,
  BudgetStatus,
  GoalLinkType,
  GoalPaceStatus,
  GoalStatus,
  type AllocationBucketValue,
  type BudgetStatusValue,
  type GoalLinkTypeValue,
  type GoalPaceStatusValue,
  type GoalStatusValue,
} from "../../Store/reducers/planning";

export type ToneVariant = "income" | "expense" | "warning" | "balance" | "neutral";

export const ALLOCATION_BUCKET_LABELS: Record<AllocationBucketValue, string> = {
  [AllocationBucket.Essential]: "Essenciais",
  [AllocationBucket.Want]: "Desejos",
  [AllocationBucket.Savings]: "Poupança",
};

export const ALLOCATION_BUCKET_TONES: Record<AllocationBucketValue, ToneVariant> = {
  [AllocationBucket.Essential]: "balance",
  [AllocationBucket.Want]: "warning",
  [AllocationBucket.Savings]: "income",
};

export const BUDGET_STATUS_META: Record<
  BudgetStatusValue,
  { label: string; tone: ToneVariant }
> = {
  [BudgetStatus.Normal]: { label: "Dentro do teto", tone: "income" },
  [BudgetStatus.Warning]: { label: "Atenção", tone: "warning" },
  [BudgetStatus.Exceeded]: { label: "Estourado", tone: "expense" },
};

export const GOAL_LINK_LABELS: Record<GoalLinkTypeValue, string> = {
  [GoalLinkType.Manual]: "Manual",
  [GoalLinkType.Wallet]: "Carteira",
  [GoalLinkType.WalletReserve]: "Caixinha",
};

export const GOAL_STATUS_LABELS: Record<GoalStatusValue, string> = {
  [GoalStatus.Active]: "Ativa",
  [GoalStatus.Paused]: "Pausada",
  [GoalStatus.Completed]: "Concluída",
  [GoalStatus.Archived]: "Arquivada",
};

export const GOAL_PACE_META: Record<
  GoalPaceStatusValue,
  { label: string; tone: ToneVariant }
> = {
  [GoalPaceStatus.Ahead]: { label: "Adiantada", tone: "income" },
  [GoalPaceStatus.OnTrack]: { label: "No ritmo", tone: "balance" },
  [GoalPaceStatus.Behind]: { label: "Atrasada", tone: "warning" },
  [GoalPaceStatus.Completed]: { label: "Concluída", tone: "income" },
  [GoalPaceStatus.Overdue]: { label: "Vencida", tone: "expense" },
};

export function formatCompetenceLabel(competence: string): string {
  const parts = competence.split("-");
  if (parts.length !== 2) return competence;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) {
    return competence;
  }
  const date = new Date(year, month - 1, 1);
  const formatted = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function shiftCompetence(competence: string, deltaMonths: number): string {
  const parts = competence.split("-");
  if (parts.length !== 2) return competence;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return competence;
  const date = new Date(year, month - 1 + deltaMonths, 1);
  const nextYear = date.getFullYear();
  const nextMonth = String(date.getMonth() + 1).padStart(2, "0");
  return `${nextYear}-${nextMonth}`;
}
