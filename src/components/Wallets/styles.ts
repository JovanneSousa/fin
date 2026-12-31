import styled from "styled-components";
import { fadeSlideUp } from "../../styles/animations";

export const WalletsContainer = styled.section`
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding-bottom: var(--space-8);
  animation: ${fadeSlideUp} 180ms ease-out;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const MasterDetailLayout = styled.div`
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);
  gap: var(--space-5);
  align-items: start;

  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-4);
  }
`;

export const WalletListPanel = styled.div`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .list-header {
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--border-subtle);
    font-size: var(--fs-xs);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
  }
`;

export const WalletListItem = styled.button<{ $selected?: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: none;
  border-left: 3px solid
    ${({ $selected }) => ($selected ? "var(--brand-primary)" : "transparent")};
  border-bottom: 1px solid var(--border-subtle);
  background-color: ${({ $selected }) =>
    $selected ? "var(--brand-soft)" : "transparent"};
  text-align: left;
  cursor: pointer;
  transition: background-color var(--transition-fast);

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background-color: ${({ $selected }) =>
      $selected ? "var(--brand-soft)" : "var(--bg-elevated)"};
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: -2px;
  }

  .item-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;

    strong {
      font-size: var(--fs-sm);
      font-weight: 600;
      color: var(--text-primary);
      display: flex;
      align-items: center;
      gap: var(--space-2);
      flex-wrap: wrap;
    }

    span {
      font-size: var(--fs-xs);
      color: var(--text-secondary);
    }
  }

  .item-balance {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
    flex-shrink: 0;

    strong {
      font-size: var(--fs-sm);
      font-weight: 700;
      color: var(--text-primary);
      font-variant-numeric: tabular-nums;
    }

    small {
      font-size: var(--fs-xs);
      color: var(--text-muted);
    }
  }
`;

export const WalletDetailColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
`;

export const WalletHeroCard = styled.article`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  @media (max-width: 768px) {
    padding: var(--space-4);
  }
`;

export const HeroMetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background-color: var(--bg-elevated);

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .metric {
    display: flex;
    flex-direction: column;
    gap: 2px;

    small {
      font-size: var(--fs-xs);
      color: var(--text-secondary);
    }

    strong {
      font-size: var(--fs-md);
      font-weight: 700;
      color: var(--text-primary);
      font-variant-numeric: tabular-nums;
    }
  }
`;

export const ArchiveModalBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);

  p {
    margin: 0;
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
  }
`;

export const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
`;

export const SectionMeta = styled.span`
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--text-secondary);
`;

export const TopActions = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);

  @media (max-width: 640px) {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    width: 100%;

    > button {
      width: 100%;
      justify-content: center;
    }
  }
`;

export const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: var(--space-3);
`;

export const SummaryCard = styled.div`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);

  .label {
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    font-weight: 500;
  }

  .value {
    font-size: var(--fs-lg);
    font-weight: 700;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
`;

export const WalletsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: var(--space-4);
`;

export const WalletCard = styled.article<{ $selected?: boolean }>`
  background-color: var(--bg-surface);
  border: 2px solid
    ${({ $selected }) =>
      $selected ? "var(--brand-primary)" : "var(--border-subtle)"};
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  cursor: pointer;
  transition: border-color var(--transition-fast);

  &:hover {
    border-color: var(--brand-primary);
  }
`;

export const WalletCardHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2);

  .title-block {
    display: flex;
    flex-direction: column;
    gap: 2px;

    h3 {
      margin: 0;
      font-size: var(--fs-md);
      font-weight: 600;
      color: var(--text-primary);
      display: flex;
      align-items: center;
      gap: var(--space-2);
      flex-wrap: wrap;
    }

    span {
      font-size: var(--fs-xs);
      color: var(--text-secondary);
    }
  }
`;

export const DefaultBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 2px var(--space-2);
  border-radius: var(--radius-pill);
  font-size: var(--fs-xs);
  font-weight: 600;
  background-color: var(--brand-soft, var(--bg-elevated));
  color: var(--brand-primary);
`;

export const BalanceBreakdown = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background-color: var(--bg-elevated);

  .metric {
    display: flex;
    flex-direction: column;
    gap: 2px;

    small {
      font-size: var(--fs-xs);
      color: var(--text-secondary);
    }

    strong {
      font-size: var(--fs-sm);
      font-weight: 600;
      color: var(--text-primary);
      font-variant-numeric: tabular-nums;
    }
  }
`;

export const CardActionsRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
  padding-top: var(--space-1);
`;

export const ReservesBody = styled.div`
  padding: var(--space-4) var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  @media (max-width: 768px) {
    padding: var(--space-4);
  }
`;

export const ReservesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--space-3);
`;

export const ReserveCard = styled.div`
  background-color: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: var(--space-3);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  .reserve-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);

    h4 {
      margin: 0;
      font-size: var(--fs-sm);
      font-weight: 600;
      color: var(--text-primary);
    }

    strong {
      font-size: var(--fs-sm);
      font-weight: 700;
      color: var(--text-primary);
      font-variant-numeric: tabular-nums;
    }
  }

  .reserve-meta {
    display: flex;
    justify-content: space-between;
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    font-variant-numeric: tabular-nums;
  }
`;

export const InlineMovementForm = styled.form`
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;

  input {
    flex: 1;
    min-width: 110px;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background-color: var(--bg-surface);
    color: var(--text-primary);
    font-size: var(--fs-sm);
    font-variant-numeric: tabular-nums;
  }
`;

export const ModalFormPanel = styled.form`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: 0;
  background: transparent;
  border: none;
`;

export const DismissibleErrorBanner = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-expense-soft);
  color: var(--color-expense);
  font-size: var(--fs-sm);
  font-weight: 500;

  .error-content {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
  }
`;
