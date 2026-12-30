import styled, { css } from "styled-components";
import type { FormularioProps } from ".";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface IconProps {
  size: "small" | "default";
}

const iconPosition = {
  small: css`
    left: 12px;
    top: 42px;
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
    .input-wrapper {
      margin-bottom: var(--space-3);
    }

    label {
      padding-bottom: var(--space-1);
      font-size: var(--fs-sm);
    }

    input,
    select,
    .input-span {
      padding: 10px 12px;
      border-radius: var(--radius-md);
    }

    .input-wrapper.has-icon input,
    .input-wrapper.has-icon select,
    .input-wrapper.has-icon .input-span,
    .input-wrapper:has(> svg) input,
    .input-wrapper:has(> svg) select,
    .input-wrapper:has(> svg) .input-span,
    .input-wrapper:has(> i) input,
    .input-wrapper:has(> i) select,
    .input-wrapper:has(> i) .input-span {
      padding-left: 38px;
    }
  `,
};

export const StyledIconForm = styled(FontAwesomeIcon).withConfig({
  shouldForwardProp: (props) => !["size"].includes(props),
})<IconProps>`
  position: absolute;
  transform: translateY(-50%);
  color: var(--text-muted);
  font-size: var(--fs-md);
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
    min-width: 0;

    i {
      position: absolute;
      left: 20px;
      top: 46px;
      transform: translateY(-50%);
      color: var(--text-muted);
      font-size: var(--fs-md);
      pointer-events: none;
      transition: color var(--transition-fast);
    }

    span {
      color: var(--color-expense);
      margin-top: var(--space-1);
      min-height: 16px;
      line-height: 1.35;
      font-size: var(--fs-xs);
      display: block;

      &:empty {
        display: none;
      }
    }
  }

  label {
    padding-bottom: var(--space-2);
    font-size: var(--fs-md);
    font-weight: 500;
    color: var(--text-secondary);
  }

  input[type="date"]::-webkit-calendar-picker-indicator {
    cursor: pointer;
  }

  input,
  select,
  .input-span {
    box-sizing: border-box;
    min-width: 0;
    max-width: 100%;
    font-size: var(--fs-lg);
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

    &[aria-invalid="true"] {
      border-color: var(--color-expense);

      &:focus,
      &:focus-visible {
        border-color: var(--color-expense);
        box-shadow: 0 0 0 3px var(--color-expense-soft);
      }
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
    font-size: var(--fs-md);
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
        font-size: var(--fs-sm);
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
