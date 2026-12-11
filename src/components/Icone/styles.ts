import styled from "styled-components";

interface BackgroundIconProps {
  background?: string;
  $interactive: boolean;
}

export const BackgroundIcon = styled.span.withConfig({
  shouldForwardProp: (props) => !["background"].includes(props),
})<BackgroundIconProps>`
  background-color: ${({ background }) => background ?? "var(--bg-elevated)"};
  color: ${({ background }) =>
    background ? "var(--text-on-brand)" : "var(--text-secondary)"};
  width: 36px;
  height: 36px;
  min-width: 36px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 50%;
  margin: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: ${({ $interactive }) => ($interactive ? "pointer" : "default")};
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast),
    box-shadow var(--transition-fast);

  &.is-active {
    background-color: var(--brand-primary);
    color: var(--text-on-brand);
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
`;
