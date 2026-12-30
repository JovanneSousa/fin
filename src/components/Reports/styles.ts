import styled from "styled-components";
import { fadeSlideUp } from "../../styles/animations";

export const ReportsContainer = styled.section`
  width: 100%;
  min-width: 0;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  animation: ${fadeSlideUp} 180ms ease-out;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const TopBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
`;

export const SectionTitle = styled.h2`
  font-size: var(--fs-xl);
  font-weight: 700;
  color: var(--text-primary);
`;

export const TabsBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--space-1);
  width: 100%;
  border-bottom: 1px solid var(--border-subtle);
  overflow-x: auto;
  max-width: 100%;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export const TabButton = styled.button<{ $active?: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  min-height: 44px;
  flex-shrink: 0;
  border: none;
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  background: transparent;
  color: ${({ $active }) =>
    $active ? "var(--brand-accent)" : "var(--text-secondary)"};
  font-size: var(--fs-md);
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  white-space: nowrap;
  cursor: pointer;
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
    background-color: var(--bg-elevated);
    color: ${({ $active }) =>
      $active ? "var(--brand-accent)" : "var(--text-primary)"};
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: -2px;
  }

  @media (max-width: 768px) {
    padding: var(--space-2) var(--space-3);
    font-size: var(--fs-sm);
    gap: var(--space-1);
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

export const KpiCard = styled.article<{ $tone?: "income" | "expense" | "neutral" }>`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  box-shadow: var(--shadow-sm);
  min-width: 0;

  .kpi-label {
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    font-weight: 600;
  }

  .kpi-value {
    font-size: var(--fs-xl);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: ${({ $tone }) =>
      $tone === "income"
        ? "var(--color-income)"
        : $tone === "expense"
          ? "var(--color-expense)"
          : "var(--text-primary)"};
  }

  .kpi-sub {
    font-size: var(--fs-xs);
    color: var(--text-secondary);
  }

  @media (max-width: 768px) {
    padding: var(--space-3);

    .kpi-value {
      font-size: var(--fs-lg);
    }
  }
`;

export const ChartCard = styled.div`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
`;

export const ChartHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);

  h3 {
    font-size: var(--fs-md);
    font-weight: 700;
    color: var(--text-primary);
  }
`;

export const ChartBox = styled.div`
  width: 100%;
  height: 280px;
`;

export const ControlsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-3);

  @media (max-width: 768px) {
    width: 100%;
    justify-content: center;

    > * {
      flex: 1 1 100%;
      width: 100%;
    }

    select,
    button {
      width: 100%;
    }
  }
`;

export const CalendarNavRow = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-3);

  strong {
    min-width: 150px;
    text-align: center;
    font-size: var(--fs-md);
    color: var(--text-primary);
  }

  @media (max-width: 768px) {
    width: 100%;
    justify-content: center;
  }
`;

export const CalendarBadgesRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);

  @media (max-width: 768px) {
    width: 100%;
    justify-content: center;
  }
`;

export const ResponsiveTableWrapper = styled.div`
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;

  @media (max-width: 768px) {
    display: none;
  }
`;

export const ReportMobileList = styled.ul`
  display: none;
  list-style: none;
  margin: 0;
  padding: 0 var(--space-4) var(--space-4);
  flex-direction: column;

  @media (max-width: 768px) {
    display: flex;
  }
`;

export const ReportMobileRow = styled.li`
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--border-subtle);

  &:last-child {
    border-bottom: none;
  }

  .row-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .row-left {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    flex: 1;
  }

  .row-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
    flex-shrink: 0;
  }

  .row-title {
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .row-sub {
    font-size: var(--fs-xs);
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
  }
`;

export const ReportMobileMetaGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-1) var(--space-3);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  background-color: var(--bg-elevated);

  .meta-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    font-size: var(--fs-xs);
    font-variant-numeric: tabular-nums;

    span {
      color: var(--text-muted);
    }

    strong {
      color: var(--text-secondary);
      font-weight: 600;
    }
  }
`;

export const AlertBanner = styled.div<{ $variant?: "danger" | "ok" }>`
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--fs-sm);
  font-weight: 500;
  border: 1px solid
    ${({ $variant }) =>
      $variant === "danger" ? "var(--color-expense)" : "var(--color-income)"};
  background-color: var(--bg-surface);
  color: ${({ $variant }) =>
    $variant === "danger" ? "var(--color-expense)" : "var(--color-income)"};
`;

export const InsightsList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  li {
    font-size: var(--fs-sm);
    color: var(--text-secondary);
    padding: var(--space-2) var(--space-3);
    background-color: var(--bg-elevated);
    border-radius: var(--radius-md);
  }
`;

export const CalendarWeekHeader = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: var(--space-2);
  text-align: center;
  font-size: var(--fs-xs);
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
`;

export const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: var(--space-2);

  @media (max-width: 768px) {
    gap: var(--space-1);
  }
`;

export const CalendarEmptySlot = styled.div`
  min-height: 78px;

  @media (max-width: 768px) {
    min-height: 44px;
  }
`;

export const CalendarCell = styled.button<{
  $selected?: boolean;
  $hasEvents?: boolean;
}>`
  min-height: 78px;
  padding: var(--space-2);
  border-radius: var(--radius-md);
  border: 1px solid
    ${({ $selected }) =>
      $selected ? "var(--brand-accent)" : "var(--border-subtle)"};
  background-color: ${({ $selected, $hasEvents }) =>
    $selected
      ? "var(--brand-soft)"
      : $hasEvents
        ? "var(--bg-surface)"
        : "var(--bg-elevated)"};
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-1);
  cursor: pointer;
  text-align: left;
  transition: border-color var(--transition-fast), background-color var(--transition-fast);

  &:hover {
    border-color: var(--brand-accent);
  }

  .day-num {
    font-size: var(--fs-sm);
    font-weight: 700;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }

  .day-totals {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: var(--fs-xs);
    font-variant-numeric: tabular-nums;
    width: 100%;
  }

  .day-dots {
    display: none;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-height: 8px;
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }

  .dot.inflow {
    background-color: var(--color-income);
  }

  .dot.outflow {
    background-color: var(--color-expense);
  }

  .inflow {
    color: var(--color-income);
  }

  .outflow {
    color: var(--color-expense);
  }

  @media (max-width: 768px) {
    min-height: 44px;
    padding: var(--space-1);
    align-items: center;
    justify-content: center;

    .day-totals {
      display: none;
    }

    .day-dots {
      display: inline-flex;
    }
  }
`;

export const ExecutiveStrip = styled.section`
  width: 100%;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-3) var(--space-4);
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
`;

export const ExecutiveMetrics = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-5);

  .exec-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .exec-label {
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    font-weight: 600;
  }

  .exec-value {
    font-size: var(--fs-md);
    font-weight: 700;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }

  .exec-value.risk {
    color: var(--color-expense);
  }

  .exec-value.ok {
    color: var(--color-income);
  }
`;
