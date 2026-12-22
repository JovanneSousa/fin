import styled from "styled-components";

export const TabsHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--space-1);
  width: 100%;
  margin: var(--space-3) 0 var(--space-4);
  border-bottom: 1px solid var(--border-subtle);
  max-width: 100%;

  @media (max-width: 768px) {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0;
    margin: var(--space-2) 0 var(--space-3);
  }
`;

export const TabButton = styled.button<{ $active: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  min-height: 44px;
  min-width: 0;
  border: none;
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  font-size: var(--fs-md);
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  cursor: pointer;
  white-space: nowrap;
  background: transparent;
  color: ${({ $active }) =>
    $active ? "var(--brand-accent)" : "var(--text-secondary)"};
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast);

  &::after {
    content: "";
    position: absolute;
    left: var(--space-2);
    right: var(--space-2);
    bottom: -1px;
    height: 2px;
    border-radius: var(--radius-pill);
    background-color: ${({ $active }) =>
      $active ? "var(--brand-accent)" : "transparent"};
    transition: background-color var(--transition-fast);
  }

  svg {
    font-size: var(--fs-sm);
    opacity: ${({ $active }) => ($active ? 1 : 0.75)};
  }

  &:hover {
    background: var(--bg-elevated);
    color: ${({ $active }) =>
      $active ? "var(--brand-accent)" : "var(--text-primary)"};
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: -2px;
  }

  @media (max-width: 768px) {
    min-height: 44px;
    padding: var(--space-2) var(--space-1);
    font-size: var(--fs-sm);
    gap: var(--space-1);

    &::after {
      left: var(--space-1);
      right: var(--space-1);
    }
  }

  @media (max-width: 420px) {
    font-size: var(--fs-xs);

    svg {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &::after {
      transition: none;
    }
  }
`;

export const PanelSurface = styled.section`
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  width: 100%;
  min-width: 0;
`;

export const PanelHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--border-subtle);

  @media (max-width: 768px) {
    padding: var(--space-4);
  }
`;

export const PanelTitle = styled.h2`
  font-size: var(--fs-lg);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
`;

export const PrimaryActionButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  min-height: 40px;
  border: none;
  border-radius: var(--radius-md);
  background: var(--brand-primary);
  color: var(--text-on-brand, var(--bg-surface));
  font-size: var(--fs-md);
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

export const SecondaryActionButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  min-height: 40px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font-size: var(--fs-md);
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: var(--bg-elevated);
    color: var(--text-primary);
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

export const FormPanel = styled.form`
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  background: var(--bg-elevated);
  border-bottom: 1px solid var(--border-subtle);

  @media (max-width: 768px) {
    padding: var(--space-4);
  }
`;

export const FormHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
`;

export const FormHeading = styled.h3`
  font-size: var(--fs-md);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
`;

export const FormFieldsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-4);

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3);
  }
`;

export const FormFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
  padding-top: var(--space-2);

  @media (max-width: 768px) {
    flex-direction: column-reverse;
  }
`;

export const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
`;

export const FieldLabel = styled.label`
  font-size: var(--fs-sm);
  font-weight: 500;
  color: var(--text-secondary);
`;

export const TextInput = styled.input`
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-size: var(--fs-md);
  min-height: 40px;
  width: 100%;

  &:focus-visible {
    outline: none;
    border-color: var(--brand-primary);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }

  @media (max-width: 768px) {
    font-size: var(--fs-lg);
    min-height: 44px;
  }
`;

export const InlineAmountInput = styled(TextInput)`
  width: 112px;
  font-variant-numeric: tabular-nums;
`;

export const SelectInput = styled.select`
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-size: var(--fs-md);
  min-height: 40px;
  width: 100%;

  &:focus-visible {
    outline: none;
    border-color: var(--brand-primary);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }

  @media (max-width: 768px) {
    font-size: var(--fs-lg);
    min-height: 44px;
  }
`;

export const DesktopTableWrapper = styled.div`
  width: 100%;
  overflow-x: auto;

  @media (max-width: 768px) {
    display: none;
  }
`;

export const DataTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: var(--bg-surface);
  font-size: var(--fs-md);
  color: var(--text-primary);

  thead th {
    background: var(--bg-elevated);
    color: var(--text-secondary);
    font-size: var(--fs-xs);
    font-weight: 600;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    border-bottom: 1px solid var(--border-subtle);
    height: 46px;
    padding: 0 var(--space-4);
    text-align: left;
    vertical-align: middle;
    white-space: nowrap;
  }

  thead th.col-right {
    text-align: right;
  }

  thead th.col-center {
    text-align: center;
  }

  tbody td {
    border-bottom: 1px solid var(--border-subtle);
    height: 58px;
    padding: var(--space-3) var(--space-4);
    vertical-align: middle;
    color: var(--text-primary);
  }

  tbody td.col-right {
    text-align: right;
  }

  tbody td.col-center {
    text-align: center;
  }

  tbody tr:last-child td {
    border-bottom: none;
  }

  tbody tr:hover {
    background: var(--bg-elevated);
  }
`;

export const MobileCardList = styled.div`
  display: none;

  @media (max-width: 768px) {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-4);
  }
`;

export const MobileCard = styled.article`
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  min-width: 0;
`;

export const MobileCardHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2);
`;

export const MobileCardFooter = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding-top: var(--space-2);
  border-top: 1px solid var(--border-subtle);
`;

export const ItemTitle = styled.span`
  font-size: var(--fs-md);
  font-weight: 600;
  color: var(--text-primary);
`;

export const ItemSub = styled.span`
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
`;

export const MoneyValue = styled.span<{ $tone?: "income" | "expense" | "neutral" }>`
  font-size: var(--fs-md);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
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
  padding: 3px var(--space-3);
  border-radius: var(--radius-pill);
  font-size: var(--fs-xs);
  font-weight: 600;
  white-space: nowrap;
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

export const ProgressCell = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 140px;
`;

export const ProgressTrack = styled.div`
  width: 100%;
  height: 6px;
  border-radius: var(--radius-pill);
  background: var(--bg-elevated);
  overflow: hidden;
`;

export const ProgressFill = styled.div<{ $percent: number }>`
  height: 100%;
  width: ${({ $percent }) => `${Math.min(100, Math.max(0, $percent))}%`};
  background: var(--brand-primary);
  border-radius: var(--radius-pill);
`;

export const ActionsGroup = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
`;

export const StateBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-8) var(--space-4);
  text-align: center;
  color: var(--text-secondary);
`;

export const ErrorStateBox = styled(StateBox)`
  color: var(--color-expense);
`;

export const StateHint = styled.p`
  margin: 0;
  max-width: 460px;
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  line-height: 1.5;
`;

export const FormErrorBanner = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-expense-soft);
  color: var(--color-expense);
  font-size: var(--fs-sm);
  font-weight: 500;
`;

export const FilterToolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
`;

export const CompactSelect = styled(SelectInput)`
  width: auto;
  min-width: 136px;
`;

export const CompactMonthInput = styled(TextInput)`
  width: auto;
  min-width: 156px;
`;
