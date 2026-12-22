import styled, { css } from "styled-components";
import { breakpoints } from "../../styles/utilStyles";

interface SeletorSectionProps {
  positionTitle: "center" | "space-between";
  page: "default" | "transacoes" | "comparativo";
  isSelecting?: boolean;
}

const styles = {
  comparativo: css`
    flex-direction: row;
    align-items: center;
    padding: 0;
    background-color: transparent;
    border: none;
    border-radius: 0;
    gap: var(--space-4);

    @media (max-width: ${breakpoints.tablet}) {
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-2);
    }
  `,
  transacoes: css`
    flex-direction: column;
    padding: var(--space-3) var(--space-4);
    background-color: var(--bg-surface);
    border-radius: var(--radius-lg);
  `,
  default: css`
    flex-direction: column;
    padding: var(--space-3) var(--space-5);
    background-color: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);

    @media (max-width: ${breakpoints.tablet}) {
      padding: var(--space-3) var(--space-4);
    }
  `,
};

export const SeletorSection = styled.section.withConfig({
  shouldForwardProp: (prop) =>
    !["positionTitle", "page", "isSelecting"].includes(prop),
})<SeletorSectionProps>`
  width: 100%;
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);

  ${({ page }) => styles[page]}

  .selector-bar {
    display: flex;
    align-items: center;
    justify-content: ${({ positionTitle }) => positionTitle};
    gap: var(--space-3);
    flex-wrap: wrap;
    width: 100%;

    @media (max-width: ${breakpoints.tablet}) {
      flex-direction: column;
      align-items: stretch;
      gap: var(--space-2);
    }
  }

  .period-context {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .period-label {
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--text-primary);
  }

  .period-hint {
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .title-mes {
    display: flex;
    align-items: center;
    justify-content: ${({ positionTitle }) =>
      positionTitle === "center" ? "center" : "flex-end"};
    gap: var(--space-2);
    flex-wrap: wrap;

    button.prev,
    button.next {
      width: 36px;
      height: 36px;
      min-width: 36px;
      padding: 0;
      margin: 0;
      color: var(--color-income);
    }

    @media (max-width: ${breakpoints.tablet}) {
      justify-content: center;
    }
  }

  .month-trigger {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background-color: var(--bg-elevated);
    color: var(--text-primary);
    font-size: var(--fs-md);
    font-weight: 500;
    cursor: pointer;
    text-transform: capitalize;
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast),
      box-shadow var(--transition-fast);

    strong {
      font-weight: 700;
      color: var(--color-income);
    }

    .calendar-icon,
    .chevron-icon {
      font-size: var(--fs-xs);
      color: var(--text-muted);
      transition: transform var(--transition-fast);
    }

    &.is-open .chevron-icon {
      transform: rotate(180deg);
    }

    &:hover {
      border-color: var(--border-strong);
    }

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 2px;
      box-shadow: 0 0 0 3px var(--focus-ring);
    }
  }

  .current-month-btn {
    width: auto;
    margin: 0;
    font-size: var(--fs-sm);
    padding: var(--space-2) var(--space-3);
  }

  .month-container {
    display: ${({ isSelecting }) => (isSelecting ? "grid" : "none")};
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: var(--space-2);
    padding-top: var(--space-3);
    border-top: 1px solid var(--border-subtle);

    @media (max-width: ${breakpoints.tablet}) {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  .container-title {
    min-width: 0;
  }

  .comparativo-range {
    font-size: var(--fs-sm);
    color: var(--text-secondary);
    text-transform: capitalize;

    strong {
      color: var(--text-primary);
      font-weight: 600;
    }
  }

  .container-pill {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    flex-wrap: wrap;

    button {
      padding: var(--space-1) var(--space-3);
      font-size: var(--fs-sm);
      border-radius: var(--radius-sm);
    }
  }
`;
