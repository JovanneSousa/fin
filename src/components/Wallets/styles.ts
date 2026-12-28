import styled from "styled-components";

export const WalletsContainer = styled.section`
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding-bottom: var(--space-8);
`;

export const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
`;

export const TopActions = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
`;

export const SectionTitle = styled.h2`
  font-size: var(--fs-lg);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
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
