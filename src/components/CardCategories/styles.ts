import styled from "styled-components";
import { breakpoints } from "../../styles/utilStyles";
import type { CardTone } from "./CardConfig";

const toneTextMap: Record<CardTone, string> = {
  income: "var(--color-income)",
  expense: "var(--color-expense)",
  balance: "var(--color-balance)",
};

const toneBgMap: Record<CardTone, string> = {
  income: "var(--color-income-soft)",
  expense: "var(--color-expense-soft)",
  balance: "var(--color-balance-soft)",
};

export const CardIconBadge = styled.div<{ $tone: CardTone }>`
  width: 32px;
  height: 32px;
  min-width: 32px;
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: var(--fs-sm);
  background-color: ${({ $tone }) => toneBgMap[$tone]};
  color: ${({ $tone }) => toneTextMap[$tone]};

  @media (max-width: ${breakpoints.tablet}) {
    width: 26px;
    height: 26px;
    min-width: 26px;
    font-size: var(--fs-xs);
    border-radius: var(--radius-sm);
  }
`;

export const CardStyled = styled.article<{
  $isPrimary: boolean;
  $tone: CardTone;
}>`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-left: ${({ $isPrimary, $tone }) =>
    $isPrimary
      ? `3px solid ${toneTextMap[$tone]}`
      : "1px solid var(--border-subtle)"};
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--space-3) var(--space-4);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-2);
  min-width: 0;
  transition: border-color var(--transition-fast);

  &:hover {
    border-color: var(--border-strong);
    border-left-color: ${({ $isPrimary, $tone }) =>
      $isPrimary ? toneTextMap[$tone] : "var(--border-strong)"};
  }

  .card-skeleton {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--space-3);
    width: 100%;

    .skeleton-meta {
      flex: 1;
      gap: 6px;
    }

    .skeleton-icon {
      width: 38px;
      height: 38px;
      min-width: 38px;
      flex-shrink: 0;
    }

    @media (max-width: ${breakpoints.tablet}) {
      gap: var(--space-2);

      .skeleton-icon {
        width: 30px;
        height: 30px;
        min-width: 30px;
      }
    }
  }

  .card-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-2);
  }

  .card-meta {
    display: flex;
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    min-width: 0;
  }

  .card-title {
    font-size: var(--fs-sm);
    font-weight: 500;
    color: var(--text-secondary);
    line-height: 1.25;
  }

  .card-scope {
    display: inline-flex;
    align-self: flex-start;
    padding: 2px 8px;
    border-radius: var(--radius-pill);
    background-color: var(--bg-elevated);
    color: var(--text-secondary);
    font-size: var(--fs-2xs);
    font-weight: 500;
    line-height: 1.2;
  }

  .valor {
    font-size: ${({ $isPrimary }) =>
      $isPrimary ? "var(--fs-2xl)" : "var(--fs-xl)"};
    font-weight: 700;
    line-height: 1.2;
    color: ${({ $tone, $isPrimary }) =>
      $isPrimary ? "var(--text-primary)" : toneTextMap[$tone]};
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }

  &.balanco .valor {
    color: var(--text-primary);
  }

  .kpi-delta {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--fs-2xs);
    font-weight: 600;
    line-height: 1.2;

    &.is-positive {
      color: var(--color-income);
    }

    &.is-negative {
      color: var(--color-expense);
    }
  }

  .card-error {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);

    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--space-2);
      flex-wrap: wrap;
    }

    .error-text {
      font-size: var(--fs-sm);
      color: var(--color-expense);
      font-weight: 500;
    }

    .retry-btn {
      width: auto;
      align-self: flex-start;
      margin: 0;
      padding: var(--space-1) var(--space-2);
      font-size: var(--fs-xs);
    }
  }

  @media (max-width: ${breakpoints.tablet}) {
    padding: var(--space-2) var(--space-3);
    gap: var(--space-1);

    .card-header-row {
      align-items: flex-start;
    }

    .card-meta {
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
    }

    .card-title {
      font-size: var(--fs-xs);
    }

    .card-scope {
      font-size: var(--fs-2xs);
      padding: 1px 6px;
    }

    .valor {
      font-size: ${({ $isPrimary }) =>
        $isPrimary ? "var(--fs-lg)" : "var(--fs-md)"};
    }
  }
`;
