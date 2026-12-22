import styled, { css } from "styled-components";
import type { ButtonVariant } from ".";
import { colors } from "../../styles/cores";
import { breakpoints } from "../../styles/utilStyles";

interface ButtonStyledProps {
  variant?: ButtonVariant;
  bgColor?: string;
  padding?: "big" | "medium" | "small";
}

const variantStyles: Record<ButtonVariant, ReturnType<typeof css>> = {
  primary: css`
    background-color: var(--brand-primary);
    color: var(--text-on-brand);
    border: 1px solid transparent;

    &:hover:not(:disabled) {
      background-color: var(--brand-primary-hover);
    }
  `,
  secondary: css`
    background-color: var(--bg-elevated);
    color: var(--text-primary);
    border: 1px solid var(--border-subtle);

    &:hover:not(:disabled) {
      background-color: var(--bg-muted);
      border-color: var(--border-strong);
    }
  `,
  danger: css`
    background-color: var(--color-expense-bg);
    color: var(--text-on-brand);
    border: 1px solid transparent;

    &:hover:not(:disabled) {
      background-color: var(--color-expense-hover);
    }
  `,
  ghost: css`
    background-color: transparent;
    color: var(--text-secondary);
    border: 1px solid transparent;

    &:hover:not(:disabled) {
      background-color: var(--bg-elevated);
      color: var(--text-primary);
    }
  `,
};

export const ButtonStyled = styled.button.withConfig({
  shouldForwardProp: (prop) => !["bgColor", "padding", "variant"].includes(prop),
})<ButtonStyledProps>`
  width: 100%;
  outline: none;
  border: 1px solid transparent;
  padding: ${({ padding }) =>
    padding === "big"
      ? "14px 24px"
      : padding === "medium"
        ? "10px 18px"
        : "10px 14px"};
  border-radius: var(--radius-md);
  margin-top: var(--space-2);
  font-size: var(--fs-md);
  font-weight: 500;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast),
    box-shadow var(--transition-fast);
  cursor: pointer;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: var(--space-2);

  ${({ variant, bgColor, theme }) => {
    if (variant) {
      return variantStyles[variant];
    }

    if (bgColor) {
      const isNeutralBg =
        bgColor === theme.lightGray ||
        bgColor === colors.transparent ||
        bgColor === theme.defaultBackgroundColor;

      return css`
        background-color: ${bgColor};
        color: ${isNeutralBg ? "var(--text-primary)" : "var(--text-on-brand)"};

        &:hover:not(:disabled) {
          @media (min-width: ${breakpoints.tablet}) {
            filter: brightness(0.92);
          }
        }
      `;
    }

    return variantStyles.primary;
  }}

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }

  &.prev,
  &.next,
  &.icon {
    margin: 0;
    max-width: 44px;
    max-height: 44px;
    background-color: transparent;
    color: var(--brand-accent);
    border-radius: var(--radius-sm);

    &:hover:not(:disabled) {
      background-color: var(--bg-elevated);
    }
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;
