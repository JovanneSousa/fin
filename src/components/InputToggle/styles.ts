import styled from "styled-components";
import { breakpoints } from "../../styles/utilStyles";

interface InputProps {
  color: string;
  isOpen: boolean;
}

export const Input = styled.div.withConfig({
  shouldForwardProp: (props) => props !== "color" && props !== "isOpen",
})<InputProps>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  background-color: ${({ color }) => color};
  color: var(--text-primary);
  padding: var(--space-3) var(--space-6);
  font-size: var(--fs-md);
  width: 100%;

  .switch {
    position: relative;
    display: inline-block;
    width: 45px;
    height: 22px;

    input {
      opacity: 0;
      width: 0;
      height: 0;
    }

    .slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: var(--border-strong);
      transition:
        background-color var(--transition-fast),
        box-shadow var(--transition-fast);
      border-radius: var(--radius-pill);
    }

    .slider::before {
      position: absolute;
      content: "";
      height: 16px;
      width: 16px;
      left: 3px;
      bottom: 3px;
      background-color: var(--bg-surface);
      transition: transform var(--transition-fast);
      border-radius: 50%;
    }

    input:checked + .slider {
      background-color: var(--brand-primary);
    }

    input:focus-visible + .slider {
      outline: 2px solid var(--brand-accent);
      outline-offset: 2px;
      box-shadow: 0 0 0 3px var(--focus-ring);
    }

    input:checked + .slider::before {
      transform: ${({ isOpen }) =>
        isOpen ? "translateX(23px)" : "translateX(15px)"};
    }
  }

  @media (max-width: ${breakpoints.tablet}) {
    padding-left: 0;
  }
`;
