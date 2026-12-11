import styled from "styled-components";

interface CorProps {
  cor: string;
  $interactive: boolean;
}

export const ContainerStyledCor = styled.div.withConfig({
  shouldForwardProp: (props) => !["cor"].includes(props),
})<CorProps>`
  width: 34px;
  height: 34px;
  min-width: 34px;
  padding: 0;
  border-radius: 50%;
  background-color: ${({ cor }) => cor};
  cursor: ${({ $interactive }) => ($interactive ? "pointer" : "default")};
  color: var(--text-on-brand);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid ${({ cor }) => cor};
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);

  &:hover {
    border-color: ${({ $interactive, cor }) =>
      $interactive ? "var(--text-primary)" : cor};
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
`;
