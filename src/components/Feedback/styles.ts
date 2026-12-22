import styled, { css } from "styled-components";

interface ContainerFeedbackProps {
  $variant: "form" | "default";
  $tone: "success" | "info" | "error";
}

const toneColorMap = {
  success: "var(--color-income)",
  info: "var(--color-balance)",
  error: "var(--color-expense)",
};

const toneBgMap = {
  success: "var(--color-income-soft)",
  info: "var(--color-balance-soft)",
  error: "var(--color-expense-soft)",
};

export const ContainerFeedback = styled.div<ContainerFeedbackProps>`
  width: 100%;
  margin: 0 auto;

  .feedback-icon {
    flex-shrink: 0;
    color: ${({ $tone }) => toneColorMap[$tone]};
  }

  .feedback-message {
    font-size: var(--fs-md);
    line-height: 1.45;
    font-weight: 500;
    color: var(--text-primary);
  }

  .feedback-close {
    width: 32px;
    height: 32px;
    min-width: 32px;
    padding: 0;
    margin: 0;
    flex-shrink: 0;
    border-radius: var(--radius-sm);
  }

  ${({ $variant, $tone }) =>
    $variant === "form"
      ? css`
          background-color: ${toneBgMap[$tone]};
          border: 1px solid ${toneColorMap[$tone]};
          border-radius: var(--radius-md);
          padding: var(--space-3) var(--space-4);
          margin-bottom: var(--space-4);
          display: flex;
          flex-direction: column;
          gap: var(--space-2);

          .feedback-body {
            display: flex;
            align-items: center;
            gap: var(--space-3);
            width: 100%;
          }

          .feedback-message {
            flex: 1;
            text-align: left;
          }
        `
      : css`
          padding: var(--space-6) var(--space-4);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--space-3);

          .feedback-body {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: var(--space-3);
          }

          .feedback-message {
            text-align: center;
            color: var(--text-secondary);
          }
        `}
`;

export const ProgressBar = styled.div<{
  progress: number;
  type: "success" | "error";
}>`
  width: 100%;
  height: 3px;
  border-radius: var(--radius-pill);
  background-color: var(--border-subtle);
  overflow: hidden;

  &::after {
    content: "";
    display: block;
    height: 100%;
    width: ${({ progress }) => progress}%;
    background-color: ${({ type }) =>
      type === "success" ? "var(--color-income)" : "var(--color-expense)"};
    transition: width 50ms linear;
  }
`;
