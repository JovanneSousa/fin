import styled from "styled-components";
import { fadeSlideUp } from "../../styles/animations";

export const CardsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  width: 100%;
  min-width: 0;
  animation: ${fadeSlideUp} 180ms ease-out;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const CardSelectorBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);

  @media (max-width: 768px) {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
    padding-bottom: 2px;

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

export const CardSelectorPill = styled.button<{ $active: boolean }>`
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-pill);
  border: 1px solid
    ${({ $active }) =>
      $active ? "var(--brand-primary)" : "var(--border-subtle)"};
  background: ${({ $active }) =>
    $active ? "var(--brand-soft)" : "var(--bg-surface)"};
  color: ${({ $active }) =>
    $active ? "var(--text-primary)" : "var(--text-secondary)"};
  font-size: var(--fs-sm);
  font-weight: ${({ $active }) => ($active ? 700 : 500)};
  cursor: pointer;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast);

  &:hover {
    border-color: var(--brand-primary);
    color: var(--text-primary);
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }

  .pill-meta {
    font-size: var(--fs-xs);
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
  }
`;

export const CardModalForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  background: var(--bg-surface);

  @media (max-width: 768px) {
    padding: var(--space-4);
  }
`;

export const InvoiceTabsNav = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: 0 var(--space-4);
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-subtle);

  @media (max-width: 768px) {
    padding: 0 var(--space-3);
  }
`;

export const InvoiceTabsViewport = styled.div<{
  $canScrollLeft: boolean;
  $canScrollRight: boolean;
}>`
  position: relative;
  flex: 1;
  min-width: 0;
  overflow: hidden;

  &::before,
  &::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    width: 28px;
    pointer-events: none;
    z-index: 2;
    transition: opacity var(--transition-fast);
  }

  &::before {
    left: 0;
    background: linear-gradient(90deg, var(--bg-surface) 20%, transparent 100%);
    opacity: ${({ $canScrollLeft }) => ($canScrollLeft ? 1 : 0)};
  }

  &::after {
    right: 0;
    background: linear-gradient(270deg, var(--bg-surface) 20%, transparent 100%);
    opacity: ${({ $canScrollRight }) => ($canScrollRight ? 1 : 0)};
  }
`;

export const InvoiceTabsTrack = styled.div`
  display: flex;
  align-items: stretch;
  gap: var(--space-1);
  overflow-x: auto;
  scroll-behavior: smooth;
  scrollbar-width: none;
  -ms-overflow-style: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export const InvoiceMonthTab = styled.button<{ $active: boolean }>`
  position: relative;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  min-height: 46px;
  border: none;
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  background: transparent;
  color: ${({ $active }) =>
    $active ? "var(--brand-accent)" : "var(--text-secondary)"};
  font-size: var(--fs-sm);
  font-weight: ${({ $active }) => ($active ? 700 : 500)};
  white-space: nowrap;
  cursor: pointer;
  font-variant-numeric: tabular-nums;
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast);

  &::after {
    content: "";
    position: absolute;
    left: var(--space-2);
    right: var(--space-2);
    bottom: 0;
    height: 2px;
    border-radius: var(--radius-pill);
    background-color: ${({ $active }) =>
      $active ? "var(--brand-accent)" : "transparent"};
    transition: background-color var(--transition-fast);
  }

  .tab-amount {
    font-size: var(--fs-xs);
    font-weight: 600;
    color: ${({ $active }) =>
      $active ? "var(--text-primary)" : "var(--text-muted)"};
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
`;

export const InvoiceHeaderMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);

  .dates-meta {
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
  }
`;

export const InvoiceHeroMetric = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;

  .hero-label {
    font-size: var(--fs-xs);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
  }

  .hero-value {
    font-size: var(--fs-2xl);
    font-weight: 700;
    line-height: var(--lh-tight);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    color: var(--text-primary);

    @media (max-width: 768px) {
      font-size: var(--fs-lg);
    }
  }

  .hero-value.is-paid {
    color: var(--color-income);
  }
`;

export const InvoiceMetricDivider = styled.div`
  width: 1px;
  height: 32px;
  background: var(--border-subtle);
  flex-shrink: 0;

  @media (max-width: 768px) {
    display: none;
  }
`;

export const InvoiceTableWrapper = styled.div`
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;

  @media (max-width: 768px) {
    display: none;
  }
`;

export const InvoiceMobileList = styled.ul`
  display: none;
  list-style: none;
  margin: 0;
  padding: 0 var(--space-4) var(--space-4);
  flex-direction: column;

  @media (max-width: 768px) {
    display: flex;
  }
`;

export const InvoiceMobileRow = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--border-subtle);

  &:last-child {
    border-bottom: none;
  }

  .item-left {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    flex: 1;
  }

  .item-title {
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .item-sub {
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }
`;

export const InvoiceSectionLabel = styled.div`
  padding: var(--space-3) var(--space-5) var(--space-2);
  font-size: var(--fs-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);

  @media (max-width: 768px) {
    padding: var(--space-3) var(--space-4) var(--space-2);
  }
`;

export const InvoiceSummaryBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-elevated);

  @media (max-width: 768px) {
    flex-wrap: nowrap;
    padding: var(--space-3) var(--space-3);
    gap: var(--space-2);
  }
`;

export const InvoiceMetricsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-5);
  flex: 1 1 auto;
  min-width: 0;

  @media (max-width: 768px) {
    gap: var(--space-2);
  }
`;

export const InvoiceInlineActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;

  @media (max-width: 768px) {
    flex-wrap: nowrap;
    gap: var(--space-1);

    button {
      padding: var(--space-1) var(--space-2);
      font-size: var(--fs-xs);
      gap: var(--space-1);
      min-height: 36px;
      white-space: nowrap;
    }
  }
`;

export const PayModalForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
    padding-top: var(--space-2);
  }
`;

export const TopBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);

  @media (max-width: 640px) {
    > button {
      width: 100%;
      justify-content: center;
    }
  }
`;

export const SectionMeta = styled.span`
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--text-secondary);
`;

export const SectionTitle = styled.h2`
  font-size: var(--fs-xl);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
`;

export const CardsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(290px, 100%), 1fr));
  gap: var(--space-4);
`;

export const CardBox = styled.article<{ $selected?: boolean }>`
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-5);
  background: var(--bg-surface);
  border: 1px solid
    ${({ $selected }) => ($selected ? "var(--brand-primary)" : "var(--border-subtle)")};
  border-radius: var(--radius-lg);
  box-shadow: ${({ $selected }) => ($selected ? "var(--shadow-md)" : "var(--shadow-sm)")};
  min-width: 0;
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: ${({ $selected }) =>
      $selected
        ? "linear-gradient(90deg, var(--brand-primary), var(--brand-accent))"
        : "var(--border-subtle)"};
  }

  @media (max-width: 768px) {
    padding: var(--space-4);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const CardHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);

  .card-title-group {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
    flex: 1;
  }

  .card-meta-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }
`;

export const CardName = styled.h3`
  overflow-wrap: anywhere;
  font-size: var(--fs-lg);
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
`;

export const CardSubtitle = styled.span`
  display: block;
  line-height: var(--lh-normal);
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
`;

export const BestDayBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 3px var(--space-3);
  border-radius: var(--radius-pill);
  background: var(--color-income-soft);
  color: var(--color-income);
  font-size: var(--fs-xs);
  font-weight: 600;
  white-space: nowrap;
`;

export const LimitMetrics = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
`;

export const MetricBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

export const MetricLabel = styled.span`
  font-size: var(--fs-xs);
  color: var(--text-muted);
`;

export const MetricValue = styled.span<{ $tone?: "income" | "expense" | "neutral" }>`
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

export const LimitBarTrack = styled.div`
  width: 100%;
  height: 8px;
  border-radius: var(--radius-pill);
  background: var(--bg-elevated);
  overflow: hidden;
`;

export const LimitBarFill = styled.div<{ $percent: number }>`
  height: 100%;
  width: ${({ $percent }) => `${Math.min(100, Math.max(0, $percent))}%`};
  background: ${({ $percent }) =>
    $percent >= 85
      ? "var(--color-expense)"
      : $percent >= 70
        ? "var(--color-warning)"
        : "var(--brand-primary)"};
  border-radius: var(--radius-pill);
`;

export const CardFooter = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding-top: var(--space-2);
  border-top: 1px solid var(--border-subtle);
`;

export const InvoiceSummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
`;

export const PayBar = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-surface);
`;

export const TimelineRow = styled.div`
  display: flex;
  gap: var(--space-2);
  overflow-x: auto;
  padding: var(--space-3) var(--space-5);
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-subtle);

  @media (max-width: 768px) {
    padding: var(--space-3) var(--space-4);
  }
`;

export const TimelinePill = styled.button<{ $active: boolean }>`
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: var(--space-2) var(--space-3);
  min-width: 112px;
  border: 1px solid
    ${({ $active }) =>
      $active ? "var(--brand-accent)" : "var(--border-subtle)"};
  border-radius: var(--radius-md);
  background: ${({ $active }) =>
    $active ? "var(--brand-soft)" : "var(--bg-surface)"};
  color: var(--text-primary);
  cursor: pointer;
  font-variant-numeric: tabular-nums;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast);

  &:hover {
    background: ${({ $active }) =>
      $active ? "var(--brand-soft)" : "var(--bg-elevated)"};
    border-color: ${({ $active }) =>
      $active ? "var(--brand-accent)" : "var(--border-strong)"};
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
`;

export const SubscriptionsKpiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-elevated);

  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
    padding: var(--space-4);
  }
`;

export const KpiMiniCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: var(--space-3) var(--space-4);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
`;

export const ArchiveModalBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5) var(--space-5);

  p {
    font-size: var(--fs-md);
    line-height: var(--lh-normal);
    color: var(--text-secondary);

    strong {
      color: var(--text-primary);
    }
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);

    button {
      width: auto;
      margin: 0;
    }
  }
`;

export const PaymentsSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-surface);

  @media (max-width: 768px) {
    padding: var(--space-4);
  }
`;

export const PaymentsHeading = styled.h4`
  margin: 0;
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--text-secondary);
`;

export const PaymentsList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
`;

export const PaymentRow = styled.li`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  background: var(--bg-elevated);
`;

export const PaymentMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

export const PaymentActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
`;

export const InlineEditForm = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-3);
  width: 100%;
`;
