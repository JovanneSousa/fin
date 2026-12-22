import styled from "styled-components";
import { breakpoints } from "../../styles/utilStyles";

export const FilterContainer = styled.div`
  background-color: var(--bg-surface);
  padding: var(--space-5) var(--space-6) var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  width: 100%;

  .filter-group {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .filter-label {
    font-size: var(--fs-md);
    font-weight: 600;
    color: var(--text-secondary);
  }

  button {
    width: 100%;
    margin-top: 0;
  }

  .filtros {
    display: flex;
    gap: var(--space-2);
  }

  .container-cat-filter {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-2);
    scrollbar-width: thin;
    scrollbar-color: var(--brand-primary) var(--bg-elevated);

    @media (max-width: ${breakpoints.tablet}) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      max-height: 224px;
      overflow-y: auto;
    }
  }

  .container-recorrencia {
    display: flex;
    gap: var(--space-4);
    align-items: center;
    justify-content: space-between;

    .recorrencia-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .filter-hint {
      font-size: var(--fs-xs);
      color: var(--text-muted);
      line-height: 1.35;
    }

    button {
      width: auto;
      min-width: 140px;
      flex-shrink: 0;
    }
  }

  .buttons-container {
    display: flex;
    gap: var(--space-3);
    width: 100%;
    padding-top: var(--space-2);
    border-top: 1px solid var(--border-subtle);
  }

  @media (max-width: ${breakpoints.tablet}) {
    padding: var(--space-4);
    gap: var(--space-4);
  }
`;
