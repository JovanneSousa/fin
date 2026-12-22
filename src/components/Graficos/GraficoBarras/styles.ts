import styled from "styled-components";
import { breakpoints } from "../../../styles/utilStyles";
import { ChartCard } from "../styles";

export const BarContainer = styled(ChartCard)`
  grid-area: a;

  .chart-month-badge {
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-secondary);
    background-color: var(--bg-elevated);
    padding: 3px 10px;
    border-radius: var(--radius-pill);
    text-transform: capitalize;
  }

  .infos-container {
    width: 100%;
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    align-items: center;
    gap: var(--space-5);

    @media (max-width: ${breakpoints.tablet}) {
      grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
      gap: var(--space-3);
    }

    @media (max-width: 359px) {
      grid-template-columns: minmax(0, 1fr);
      gap: var(--space-3);
    }
  }

  .chart-area {
    width: 100%;
    min-width: 0;
  }

  .legenda-container {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--space-3);
  }
`;

export const LegendItemStyled = styled.div`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--fs-md);

  p {
    color: var(--text-secondary);
  }

  &:last-child {
    padding-top: var(--space-3);
    border-top: 1px solid var(--border-subtle);

    p,
    span {
      font-weight: 600;
      color: var(--text-primary);
    }
  }

  .receita {
    color: var(--color-income);
    font-weight: 600;
  }

  .despesa {
    color: var(--color-expense);
    font-weight: 600;
  }

  span {
    min-height: 20px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  @media (max-width: ${breakpoints.tablet}) {
    font-size: var(--fs-xs);
    gap: var(--space-1);

    p {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
`;
