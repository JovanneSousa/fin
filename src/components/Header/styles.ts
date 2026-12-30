import styled from "styled-components";
import { breakpoints } from "../../styles/utilStyles";

export const HeaderSection = styled.header`
  background-color: var(--bg-surface);
  border-bottom: 1px solid var(--border-subtle);
  padding: var(--space-3) var(--space-4);
  position: sticky;
  top: 0;
  left: 0;
  z-index: var(--z-header);

  @media (max-width: ${breakpoints.tablet}) {
    padding: var(--space-2) var(--space-3);
  }

  .container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-3);
    width: 100%;
    padding: 0;
  }

  .header-heading {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .page-title {
    font-size: var(--fs-2xl);
    font-weight: 700;
    line-height: 1.2;
    color: var(--text-primary);

    @media (max-width: ${breakpoints.tablet}) {
      font-size: var(--fs-xl);
    }
  }

  .greeting {
    font-size: var(--fs-sm);
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    strong {
      color: var(--text-primary);
      font-weight: 600;
    }
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-shrink: 0;

    button {
      margin: 0;
      width: auto;
    }
  }

  .header-logout-btn {
    height: 38px;
    padding: 0 var(--space-3);
    font-size: var(--fs-md);
    border-radius: var(--radius-sm);
  }
`;
