import type { CSSProperties } from "react";

export const formatCompactCurrencyAxis = (
  value: number,
  hideValues: boolean,
): string => {
  if (hideValues) return "•••";
  const abs = Math.abs(value);
  if (abs >= 1_000_000) {
    return `R$ ${(value / 1_000_000).toFixed(1).replace(".0", "")}M`;
  }
  if (abs >= 1_000) {
    return `R$ ${(value / 1_000).toFixed(1).replace(".0", "")}k`;
  }
  return `R$ ${Math.round(value)}`;
};

export const CHART_TOOLTIP_CONTENT_STYLE: CSSProperties = {
  backgroundColor: "var(--bg-surface)",
  border: "1px solid var(--border-subtle)",
  borderRadius: "12px",
  color: "var(--text-primary)",
  boxShadow: "var(--shadow-md)",
};

export const CHART_TOOLTIP_LABEL_STYLE: CSSProperties = {
  color: "var(--text-primary)",
  fontWeight: 600,
  marginBottom: "4px",
};
