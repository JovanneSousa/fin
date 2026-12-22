import styled, { css } from "styled-components";

interface ContainerLoaderProps {
  $variant: "form" | "default";
}

export const ContainerLoader = styled.div<ContainerLoaderProps>`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: var(--space-4);
  width: 100%;
  margin: 0 auto;

  ${({ $variant }) =>
    $variant === "form"
      ? css`
          position: absolute;
          inset: 0;
          height: 100%;
          padding: var(--space-6);
          background-color: var(--bg-surface);
          border-radius: var(--radius-lg);
          z-index: 5;
        `
      : css`
          min-height: 160px;
          padding: var(--space-6);
          grid-column: 1 / -1;
        `}

  p {
    margin-top: 0;
    font-size: var(--fs-md);
    font-weight: 500;
    color: var(--text-secondary);
  }
`;
