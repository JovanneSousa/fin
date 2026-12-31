import type { Transacao } from "../Store/reducers/transactions";
import {
  TransactionNature,
  TransactionStatus,
  TransactionType,
} from "./Enums/Transacao";

export interface PeriodTotals {
  receita: number;
  despesa: number;
  balanco: number;
}

export function isNonOperationalTransaction(item: Transacao): boolean {
  return (
    item.status === TransactionStatus.Cancelled ||
    item.nature === TransactionNature.Transfer ||
    item.nature === TransactionNature.InvoiceSettlement
  );
}

export function computePeriodTotals(items: Transacao[]): PeriodTotals {
  let receita = 0;
  let despesa = 0;

  for (const item of items) {
    if (isNonOperationalTransaction(item)) continue;

    if (item.nature === TransactionNature.Refund) {
      despesa -= item.amount;
      continue;
    }

    if (item.type === TransactionType.Renda) receita += item.amount;
    if (item.type === TransactionType.Despesa) despesa += item.amount;
  }

  return {
    receita,
    despesa: Math.max(0, despesa),
    balanco: receita - Math.max(0, despesa),
  };
}

export type CategoryChartDatum = {
  name: string;
  value: number;
  color: string;
};

export function groupTransactionsByCategory(
  items: Transacao[],
  targetType: TransactionType,
): CategoryChartDatum[] {
  const mapa = new Map<string, { value: number; color: string }>();

  for (const t of items) {
    if (isNonOperationalTransaction(t)) continue;

    const isRefund = t.nature === TransactionNature.Refund;
    if (isRefund) {
      if (targetType !== TransactionType.Despesa) continue;
    } else if (t.type !== targetType) {
      continue;
    }

    const nomeCategoria = t.category?.name || "Sem categoria";
    const cor = t.category?.color?.url || "var(--text-muted)";
    const delta = isRefund ? -t.amount : t.amount;
    const atual = mapa.get(nomeCategoria);

    if (atual) {
      mapa.set(nomeCategoria, {
        value: atual.value + delta,
        color: atual.color || cor,
      });
    } else {
      mapa.set(nomeCategoria, {
        value: delta,
        color: cor,
      });
    }
  }

  return Array.from(mapa.entries())
    .map(([name, { value, color }]) => ({
      name,
      value: Math.max(0, value),
      color,
    }))
    .filter((entry) => entry.value > 0)
    .sort((a, b) => b.value - a.value);
}

export function formatCompactCurrencyTick(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (abs >= 1_000_000) {
    const num = (abs / 1_000_000).toLocaleString("pt-BR", {
      maximumFractionDigits: 1,
    });
    return `${sign}R$ ${num}M`;
  }

  if (abs >= 1_000) {
    const num = (abs / 1_000).toLocaleString("pt-BR", {
      maximumFractionDigits: abs >= 10_000 ? 0 : 1,
    });
    return `${sign}R$ ${num}k`;
  }

  return `${sign}R$ ${abs.toLocaleString("pt-BR", {
    maximumFractionDigits: 0,
  })}`;
}
