import styled, { css } from "styled-components";

interface PillProps {
  radius: boolean;
}

export const PillStyled = styled.button.withConfig({
  shouldForwardProp: (prop) => !["radius"].includes(prop),
})<PillProps>`
  background-color: var(--bg-surface);
  color: var(--text-secondary);
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: var(--space-2) var(--space-4);
  font-size: var(--fs-md);
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast),
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
  border: none;
  border-bottom: 2px solid transparent;

  &:hover:not(:disabled) {
    color: var(--brand-accent);
    border-bottom-color: var(--brand-accent);
  }

  &.is-active {
    background-color: var(--brand-primary);
    color: var(--text-on-brand);
    border-bottom-color: var(--brand-primary);
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }

  ${({ radius }: PillProps) =>
    radius &&
    css`
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-subtle);

      &:hover:not(:disabled) {
        border-color: var(--brand-accent);
      }

      &.is-active {
        background-color: var(--brand-primary);
        color: var(--text-on-brand);
        border-color: var(--brand-primary);
      }
    `}

  &.months {
    border: 1px solid var(--border-strong);
    color: var(--text-primary);

    &:hover:not(:disabled),
    &.is-active {
      background-color: var(--brand-primary);
      color: var(--text-on-brand);
      border-color: var(--brand-primary);
    }
  }
`;
