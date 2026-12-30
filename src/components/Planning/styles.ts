import styled, { css } from "styled-components";
import { fadeSlideUp } from "../../styles/animations";
import type { ToneVariant } from "./constants";

const toneStyles = (tone: ToneVariant) => {
  switch (tone) {
    case "income":
      return css`
        color: var(--color-income);
        background: var(--color-income-soft);
      `;
    case "expense":
      return css`
        color: var(--color-expense);
        background: var(--color-expense-soft);
      `;
    case "warning":
      return css`
        color: var(--color-warning);
        background: var(--color-warning-soft);
      `;
    case "balance":
      return css`
        color: var(--color-balance);
        background: var(--color-balance-soft);
      `;
    default:
      return css`
        color: var(--text-secondary);
        background: var(--bg-elevated);
      `;
  }
};

const barToneColor = (tone: ToneVariant) => {
  switch (tone) {
    case "income":
      return "var(--color-income)";
    case "expense":
      return "var(--color-expense)";
    case "warning":
      return "var(--color-warning)";
    case "balance":
      return "var(--color-balance)";
    default:
      return "var(--brand-accent)";
  }
};

export const PlanningContainer = styled.section`
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  width: 100%;
  min-width: 0;
  max-width: 100%;
  animation: ${fadeSlideUp} 180ms ease-out;

  @media (max-width: 768px) {
    gap: var(--space-3);
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const TopControlsRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  border-bottom: 1px solid var(--border-subtle);

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: var(--space-2);
    border-bottom: none;
  }
`;

export const CompetenceStepper = styled.div`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: var(--space-1) var(--space-2);
  margin-bottom: var(--space-2);

  @media (max-width: 768px) {
    display: flex;
    width: 100%;
    justify-content: space-between;
    padding: 2px var(--space-1);
    margin-bottom: 0;
  }
`;

export const StepperButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  transition: background 150ms ease, color 150ms ease;

  &:hover {
    background: var(--bg-elevated);
    color: var(--text-primary);
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
  }
`;

export const CompetenceLabel = styled.span`
  min-width: 148px;
  text-align: center;
  font-size: var(--fs-md);
  font-weight: 600;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
`;

export const TabsBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--space-1);
  max-width: 100%;

  @media (max-width: 768px) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0;
    width: 100%;
    border-bottom: 1px solid var(--border-subtle);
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
  }
`;

export const KpiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: var(--space-3);

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);
  }
`;

export const KpiCard = styled.article`
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  min-width: 0;

  @media (max-width: 768px) {
    padding: var(--space-2) var(--space-3);
    gap: 2px;
    border-radius: var(--radius-md);
  }
`;

export const KpiLabel = styled.span`
  font-size: var(--fs-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-secondary);

  @media (max-width: 768px) {
    font-size: var(--fs-2xs);
  }
`;

export const KpiValue = styled.strong<{ $tone?: ToneVariant }>`
  font-size: var(--fs-xl);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: ${({ $tone }) => {
    if ($tone === "income") return "var(--color-income)";
    if ($tone === "expense") return "var(--color-expense)";
    if ($tone === "warning") return "var(--color-warning)";
    if ($tone === "balance") return "var(--color-balance)";
    return "var(--text-primary)";
  }};

  @media (max-width: 768px) {
    font-size: var(--fs-md);
  }
`;

export const KpiMeta = styled.span`
  font-size: var(--fs-xs);
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  @media (max-width: 768px) {
    font-size: var(--fs-2xs);
  }
`;

export const Toolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
`;

export const ActionsGroup = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
`;

export const ToolbarActions = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;

  @media (max-width: 640px) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;

    button {
      min-height: 38px;
      padding: 0 var(--space-2);
      font-size: var(--fs-xs);
    }
  }
`;

export const PrimaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 40px;
  padding: 0 var(--space-4);
  border: none;
  border-radius: var(--radius-md);
  background: var(--brand-primary);
  color: var(--text-on-brand);
  font-size: var(--fs-md);
  font-weight: 600;
  cursor: pointer;
  transition: background 150ms ease;

  &:hover:not(:disabled) {
    background: var(--brand-primary-hover);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
  }
`;

export const SecondaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 40px;
  padding: 0 var(--space-4);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-size: var(--fs-md);
  font-weight: 500;
  cursor: pointer;
  transition: background 150ms ease, border-color 150ms ease;

  &:hover:not(:disabled) {
    background: var(--bg-elevated);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
  }
`;

export const DangerButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 40px;
  padding: 0 var(--space-4);
  border: 1px solid var(--color-expense);
  border-radius: var(--radius-md);
  background: var(--color-expense-soft);
  color: var(--color-expense);
  font-size: var(--fs-md);
  font-weight: 600;
  cursor: pointer;
  transition: opacity 150ms ease;

  &:hover:not(:disabled) {
    opacity: 0.85;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid var(--color-expense);
    outline-offset: 2px;
  }
`;

export const IconActionButton = styled.button<{ $danger?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  color: ${({ $danger }) =>
    $danger ? "var(--color-expense)" : "var(--text-secondary)"};
  cursor: pointer;
  transition: background 150ms ease, color 150ms ease;

  &:hover {
    background: ${({ $danger }) =>
      $danger ? "var(--color-expense-soft)" : "var(--bg-elevated)"};
    color: ${({ $danger }) =>
      $danger ? "var(--color-expense)" : "var(--text-primary)"};
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
  }

  @media (max-width: 640px) {
    width: 36px;
    height: 36px;
  }
`;

export const SurfaceCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  min-width: 0;

  @media (max-width: 640px) {
    padding: var(--space-3);
    gap: var(--space-3);
  }
`;

export const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
`;

export const CardTitle = styled.h3`
  font-size: var(--fs-lg);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
`;

export const Badge = styled.span<{ $tone: ToneVariant }>`
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 2px 10px;
  border-radius: var(--radius-pill);
  font-size: var(--fs-xs);
  font-weight: 600;
  white-space: nowrap;
  ${({ $tone }) => toneStyles($tone)}
`;

export const ProgressTrack = styled.div`
  width: 100%;
  height: 8px;
  border-radius: var(--radius-pill);
  background: var(--bg-elevated);
  overflow: hidden;
`;

export const ProgressFill = styled.div<{ $percent: number; $tone: ToneVariant }>`
  height: 100%;
  width: ${({ $percent }) => `${Math.min(100, Math.max(0, $percent))}%`};
  border-radius: var(--radius-pill);
  background: ${({ $tone }) => barToneColor($tone)};
  transition: width 220ms ease;
`;

export const FormPanel = styled.form`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
`;

export const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-4);
`;

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-1);

  label {
    font-size: var(--fs-sm);
    font-weight: 500;
    color: var(--text-secondary);
  }

  input,
  select,
  textarea {
    width: 100%;
    min-height: 42px;
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--bg-elevated);
    color: var(--text-primary);
    font-size: var(--fs-md);
    font-family: inherit;
    font-variant-numeric: tabular-nums;

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 1px;
    }

    @media (max-width: 640px) {
      font-size: var(--fs-lg);
    }
  }
`;

export const FieldError = styled.span`
  min-height: 16px;
  font-size: var(--fs-xs);
  color: var(--color-expense);
`;

export const CardsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-4);
  align-items: stretch;

  @media (max-width: 1100px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }
`;

export const ItemCard = styled.article`
  display: grid;
  grid-template-rows: 48px auto auto auto;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  min-width: 0;
  height: 100%;
  transition: border-color 150ms ease, box-shadow 150ms ease;

  @media (max-width: 640px) {
    grid-template-rows: auto auto auto auto;
    gap: var(--space-2);
    padding: var(--space-3);
    border-radius: var(--radius-md);
  }
`;

export const CardTopRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2);
  min-width: 0;
`;

export const CardIdentity = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
  flex: 1;
`;

export const TruncatedTitle = styled.h3`
  font-size: var(--fs-md);
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const CardSubSlot = styled.div`
  min-height: 20px;
  display: flex;
  align-items: center;
`;

export const CardHeroRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2);
  min-width: 0;
`;

export const HeroAmount = styled.strong<{ $tone?: ToneVariant }>`
  font-size: var(--fs-xl);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: ${({ $tone }) => {
    if ($tone === "income") return "var(--color-income)";
    if ($tone === "expense") return "var(--color-expense)";
    if ($tone === "warning") return "var(--color-warning)";
    if ($tone === "balance") return "var(--color-balance)";
    return "var(--text-primary)";
  }};

  @media (max-width: 640px) {
    font-size: var(--fs-lg);
  }
`;

export const ProgressRow = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: var(--space-3);
`;

export const PercentLabel = styled.span<{ $tone?: ToneVariant }>`
  font-size: var(--fs-xs);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  min-width: 44px;
  text-align: right;
  color: ${({ $tone }) => {
    if ($tone === "income") return "var(--color-income)";
    if ($tone === "expense") return "var(--color-expense)";
    if ($tone === "warning") return "var(--color-warning)";
    if ($tone === "balance") return "var(--color-balance)";
    return "var(--text-secondary)";
  }};
`;

export const CardFooterRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding-top: var(--space-3);
  border-top: 1px solid var(--border-subtle);
  min-width: 0;

  @media (max-width: 640px) {
    padding-top: var(--space-2);
  }
`;

export const LockerRegion = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
`;

export const LockerOverlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  background: color-mix(in srgb, var(--bg-surface) 76%, transparent);
  backdrop-filter: blur(2px);
  border-radius: var(--radius-lg);
`;

export const LockerPill = styled.div`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-pill);
  box-shadow: var(--shadow-md);
  color: var(--text-primary);
  font-size: var(--fs-sm);
  font-weight: 600;
`;

export const ModalConfirmBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  p {
    margin: 0;
    font-size: var(--fs-md);
    color: var(--text-secondary);
    line-height: var(--lh-normal);
  }
`;

export const ModalFooterActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
  padding-top: var(--space-2);
`;

export const RowBetween = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  flex-wrap: wrap;
`;

export const TabularValue = styled.span<{ $tone?: ToneVariant }>`
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: ${({ $tone }) => {
    if ($tone === "income") return "var(--color-income)";
    if ($tone === "expense") return "var(--color-expense)";
    if ($tone === "warning") return "var(--color-warning)";
    if ($tone === "balance") return "var(--color-balance)";
    return "var(--text-primary)";
  }};
`;

export const MutedText = styled.span`
  font-size: var(--fs-sm);
  color: var(--text-muted);
`;

export const Banner = styled.div<{ $tone: ToneVariant }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  flex-wrap: wrap;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--fs-sm);
  font-weight: 500;
  ${({ $tone }) => toneStyles($tone)}
`;

export const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-8) var(--space-4);
  text-align: center;
  background: var(--bg-surface);
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-lg);
  color: var(--text-secondary);

  p {
    margin: 0;
    font-size: var(--fs-md);
    max-width: 420px;
  }
`;

export const ChartWrapper = styled.div`
  width: 100%;
  height: 260px;

  @media (max-width: 640px) {
    height: 210px;
  }
`;

export const InlineLink = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 0 var(--space-3);
  border: 1px solid currentColor;
  border-radius: var(--radius-md);
  color: inherit;
  font-size: var(--fs-sm);
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;

  &:hover {
    opacity: 0.85;
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
  }
`;

export const ConfirmBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--bg-elevated);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);

  p {
    margin: 0;
    font-size: var(--fs-md);
    color: var(--text-primary);
  }
`;

export const CheckboxLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  cursor: pointer;
`;
