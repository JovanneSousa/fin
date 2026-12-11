import styled, { css } from "styled-components";
import type { FormularioProps } from ".";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface IconProps {
  size: "small" | "default";
}

const iconPosition = {
  small: css`
    left: 14px;
    top: 46px;
  `,
  default: css`
    left: 20px;
    top: 50px;
  `,
};

const estilos = {
  default: css`
    input,
    select,
    .input-span {
      padding: 14px 44px;
      border-radius: var(--radius-md);
    }
  `,
  small: css`
    input,
    select,
    .input-span {
      padding: 11px 40px;
      border-radius: var(--radius-md);
    }
  `,
};

export const StyledIconForm = styled(FontAwesomeIcon).withConfig({
  shouldForwardProp: (props) => !["size"].includes(props),
})<IconProps>`
  position: absolute;
  transform: translateY(-50%);
  color: var(--text-muted);
  font-size: 15px;
  pointer-events: none;
  transition: color var(--transition-fast);

  ${({ size }) => iconPosition[size]}
`;

export const StyledForm = styled.form.withConfig({
  shouldForwardProp: (props) => !["size"].includes(props),
})<FormularioProps>`
  padding: var(--space-1) 0;
  ${({ size }) => estilos[size]}

  .input-wrapper {
    display: flex;
    flex-direction: column;
    margin-bottom: var(--space-3);
    position: relative;

    i {
      position: absolute;
      left: 20px;
      top: 46px;
      transform: translateY(-50%);
      color: var(--text-muted);
      font-size: 15px;
      pointer-events: none;
      transition: color var(--transition-fast);
    }

    span {
      color: var(--color-expense);
      margin-top: var(--space-1);
      min-height: 16px;
      line-height: 1.35;
      font-size: 12px;
      display: block;
    }
  }

  label {
    padding-bottom: var(--space-2);
    font-size: 14px;
    font-weight: 500;
    color: var(--text-secondary);
  }

  input[type="date"]::-webkit-calendar-picker-indicator {
    position: absolute;
    left: 12px;
    cursor: pointer;
  }

  input,
  select,
  .input-span {
    font-size: 16px;
    border: 1px solid var(--border-subtle);
    outline: none;
    background-color: var(--bg-elevated);
    color: var(--text-primary);
    font-weight: 500;
    width: 100%;
    transition:
      border-color var(--transition-fast),
      box-shadow var(--transition-fast),
      background-color var(--transition-fast);

    &:focus,
    &:focus-visible {
      border-color: var(--brand-primary);
      box-shadow: 0 0 0 3px var(--focus-ring);
    }

    &:focus + i,
    &:focus + svg,
    &:focus-visible + i,
    &:focus-visible + svg {
      color: var(--brand-accent);
    }

    &:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }
  }

  select {
    appearance: none;
  }

  .input-check,
  .container-check {
    display: flex;
    align-items: center;
    width: 100%;
    padding: var(--space-2) var(--space-3);
    font-size: 15px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background-color: var(--bg-elevated);
    color: var(--text-primary);
    font-weight: 500;
    cursor: pointer;
    gap: var(--space-2);
    margin-bottom: var(--space-3);

    label {
      padding: 0;
      color: var(--text-primary);
      cursor: pointer;
    }

    input[type="checkbox"] {
      width: 18px;
      height: 18px;
      padding: 0;
      accent-color: var(--brand-primary);
      cursor: pointer;
    }
  }

  .container-check {
    overflow: hidden;
    display: block;
    max-height: 52px;
    transition: max-height var(--transition-normal);

    &.open {
      max-height: 180px;
    }

    & > .input-check {
      padding: 0;
      margin: 0;
      border: none;
      background-color: transparent;
    }

    .parcelas {
      margin-top: var(--space-2);
      visibility: hidden;

      &.open {
        visibility: visible;
      }

      label {
        font-size: 13px;
        display: block;
        padding: var(--space-2) 0 var(--space-1);
        color: var(--text-secondary);
      }

      input {
        background-color: var(--bg-surface);
        padding: var(--space-2) var(--space-3);
      }
    }
  }
`;
