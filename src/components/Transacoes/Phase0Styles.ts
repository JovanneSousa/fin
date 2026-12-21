import styled from "styled-components";

export const TabsHeader = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: var(--space-4) 0;
  padding: var(--space-1);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  width: fit-content;
  max-width: 100%;
  overflow-x: auto;
`;

export const TabButton = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  min-height: 40px;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  background: ${({ $active }) => ($active ? "var(--brand-primary)" : "transparent")};
  color: ${({ $active }) => ($active ? "var(--text-on-brand, var(--bg-surface))" : "var(--text-secondary)")};
  transition: background 180ms ease, color 180ms ease;

  &:hover {
    background: ${({ $active }) => ($active ? "var(--brand-primary-hover)" : "var(--bg-elevated)")};
    color: ${({ $active }) => ($active ? "var(--text-on-brand, var(--bg-surface))" : "var(--text-primary)")};
  }

  &:focus-visible {
    outline: 2px solid var(--brand-primary);
    outline-offset: 2px;
  }

  @media (max-width: 768px) {
    min-height: 44px;
    padding: var(--space-2) var(--space-3);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const PanelCard = styled.section`
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;

  @media (max-width: 768px) {
    padding: var(--space-4);
  }
`;

export const PanelTopRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
`;

export const PanelTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
`;

export const PrimaryActionButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  min-height: 40px;
  border: none;
  border-radius: var(--radius-md);
  background: var(--brand-primary);
  color: var(--text-on-brand, var(--bg-surface));
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: var(--brand-primary-hover);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid var(--brand-primary);
    outline-offset: 2px;
  }

  @media (max-width: 768px) {
    min-height: 44px;
  }
`;

export const GhostIconButton = styled.button<{ $danger?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  min-height: 36px;
  padding: var(--space-2);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: transparent;
  color: ${({ $danger }) => ($danger ? "var(--color-expense)" : "var(--text-secondary)")};
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${({ $danger }) => ($danger ? "var(--color-expense-soft)" : "var(--bg-elevated)")};
    color: ${({ $danger }) => ($danger ? "var(--color-expense)" : "var(--text-primary)")};
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid var(--brand-primary);
    outline-offset: 2px;
  }

  @media (max-width: 768px) {
    min-width: 44px;
    min-height: 44px;
  }
`;

export const FormGrid = styled.form`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
`;

export const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
`;

export const FieldLabel = styled.label`
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
`;

export const TextInput = styled.input`
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-size: 14px;
  min-height: 40px;

  &:focus-visible {
    outline: none;
    border-color: var(--brand-primary);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }

  @media (max-width: 768px) {
    font-size: 16px;
    min-height: 44px;
  }
`;

export const SelectInput = styled.select`
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-size: 14px;
  min-height: 40px;

  &:focus-visible {
    outline: none;
    border-color: var(--brand-primary);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }

  @media (max-width: 768px) {
    font-size: 16px;
    min-height: 44px;
  }
`;

export const ItemList = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
`;

export const ItemRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  min-width: 0;
`;

export const ItemMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
`;

export const ItemTitle = styled.span`
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
`;

export const ItemSub = styled.span`
  font-size: 13px;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
`;

export const MoneyValue = styled.span<{ $tone?: "income" | "expense" | "neutral" }>`
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: ${({ $tone }) =>
    $tone === "income"
      ? "var(--color-income)"
      : $tone === "expense"
        ? "var(--color-expense)"
        : "var(--text-primary)"};
`;

export const StatusBadge = styled.span<{ $variant: "active" | "paused" | "cancelled" }>`
  display: inline-flex;
  align-items: center;
  padding: 2px var(--space-2);
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 600;
  background: ${({ $variant }) =>
    $variant === "active"
      ? "var(--color-income-soft)"
      : $variant === "paused"
        ? "var(--color-warning-soft)"
        : "var(--color-expense-soft)"};
  color: ${({ $variant }) =>
    $variant === "active"
      ? "var(--color-income)"
      : $variant === "paused"
        ? "var(--color-warning)"
        : "var(--color-expense)"};
`;

export const ActionsGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
`;

export const EmptyBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-6);
  text-align: center;
  color: var(--text-secondary);
`;

export const ErrorBanner = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--color-expense-soft);
  color: var(--color-expense);
  font-size: 14px;
`;
