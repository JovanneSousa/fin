import {
  AllocationBucket,
  BudgetStatus,
  type AllocationBucketValue,
  type BudgetStatusValue,
} from "../../Store/reducers/planning";

export type ToneVariant = "income" | "expense" | "warning" | "balance" | "neutral";

export const ALLOCATION_BUCKET_LABELS: Record<AllocationBucketValue, string> = {
  [AllocationBucket.Essential]: "Essenciais",
  [AllocationBucket.Want]: "Desejos",
  [AllocationBucket.Savings]: "Poupança",
};

export const ALLOCATION_BUCKET_OPTIONS: ReadonlyArray<{
  value: AllocationBucketValue;
  label: string;
}> = [
  {
    value: AllocationBucket.Essential,
    label: ALLOCATION_BUCKET_LABELS[AllocationBucket.Essential],
  },
  {
    value: AllocationBucket.Want,
    label: ALLOCATION_BUCKET_LABELS[AllocationBucket.Want],
  },
  {
    value: AllocationBucket.Savings,
    label: ALLOCATION_BUCKET_LABELS[AllocationBucket.Savings],
  },
];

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
