import styled, { css } from "styled-components";
import { breakpoints } from "../../styles/utilStyles";

interface TitleProps {
  graph: "line" | "bar" | "rosca";
}

export const Title = styled.div.withConfig({
  shouldForwardProp: (prop) => !["graph"].includes(prop),
})<TitleProps>`
  padding: var(--space-2) var(--space-4);
  display: flex;
  align-items: center;
  color: var(--text-primary);
  font-size: var(--fs-xl);
  font-weight: 700;
  align-self: flex-start;
  gap: var(--space-4);

  button {
    margin: 0;
  }

  ${({ graph }) =>
    graph !== "bar" &&
    css`
      justify-content: space-between;
    `}

  @media (max-width: ${breakpoints.tablet}) {
    padding: var(--space-2) 0;
  }
`;

export const ChartCard = styled.section`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  width: 100%;
  min-width: 0;
  height: 100%;

  @media (max-width: ${breakpoints.tablet}) {
    padding: var(--space-4);
    gap: var(--space-3);
  }

  .chart-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    flex-wrap: wrap;
    padding-bottom: var(--space-3);
    border-bottom: 1px solid var(--border-subtle);

    h2 {
      font-size: var(--fs-lg);
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1.3;
    }
  }
`;

export const ChartStateBox = styled.div`
  width: 100%;
  grid-column: 1 / -1;
  min-height: 180px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: var(--space-3);
  padding: var(--space-4);

  p {
    font-size: var(--fs-md);
    color: var(--text-secondary);
    max-width: 300px;
    line-height: 1.45;
  }

  .error-msg {
    color: var(--color-expense);
    font-weight: 500;
  }

  button {
    width: auto;
    margin: 0;
    padding: var(--space-2) var(--space-4);
    font-size: var(--fs-sm);
  }
`;
