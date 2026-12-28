import styled from "styled-components";
import { breakpoints } from "../../../styles/utilStyles";
import { ChartCard } from "../styles";

interface ContainerCorProps {
  bg: string;
}

export const GraficoRoscaContainer = styled(ChartCard)`
  grid-area: b;

  .segmented-toggle {
    display: flex;
    gap: var(--space-2);

    .toggle-btn {
      width: auto;
      margin: 0;
      padding: var(--space-1) var(--space-3);
      font-size: var(--fs-sm);
      border-radius: var(--radius-sm);
    }
  }

  .infos-container {
    width: 100%;
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
    align-items: center;
    gap: var(--space-4);

    @media (max-width: ${breakpoints.tablet}) {
      grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
      gap: var(--space-3);
    }

    @media (max-width: 359px) {
      grid-template-columns: minmax(0, 1fr);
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
    gap: var(--space-2);

    .legenda-item {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--fs-md);

      .cat-name-group {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        min-width: 0;
      }

      .cat-name {
        color: var(--text-primary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .receita {
        color: var(--color-income);
        font-weight: 600;
        white-space: nowrap;
      }

      .despesa {
        color: var(--color-expense);
        font-weight: 600;
        white-space: nowrap;
      }

      @media (max-width: ${breakpoints.tablet}) {
        font-size: var(--fs-xs);
        gap: var(--space-1);
      }
    }
  }
`;

export const ContainerCor = styled.span.withConfig({
  shouldForwardProp: (prop) => !["bg"].includes(prop),
})<ContainerCorProps>`
  width: 12px;
  height: 12px;
  min-width: 12px;
  border-radius: 50%;
  background-color: ${({ bg }) => bg};
  flex-shrink: 0;

  @media (max-width: ${breakpoints.tablet}) {
    width: 10px;
    height: 10px;
    min-width: 10px;
  }
`;
