import styled from "styled-components";
import { breakpoints } from "../../styles/utilStyles";

interface OverlayProps {
  $maxWidth: string;
}

export const Overlay = styled.div<OverlayProps>`
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  background: var(--overlay-backdrop);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: var(--space-4);
  z-index: var(--z-modal);

  .modal {
    background-color: var(--bg-surface);
    color: var(--text-primary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    width: 100%;
    max-width: ${({ $maxWidth }) => $maxWidth};
    max-height: calc(100vh - 32px);
    overflow-y: auto;
    outline: none;
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-5) var(--space-6) var(--space-4);
    border-bottom: 1px solid var(--border-subtle);

    @media (max-width: ${breakpoints.tablet}) {
      padding: var(--space-4);
    }
  }

  .modal-title {
    font-size: 18px;
    font-weight: 700;
    line-height: 1.3;
    color: var(--text-primary);
  }

  .modal-close-btn {
    width: 36px;
    height: 36px;
    min-width: 36px;
    padding: 0;
    margin: 0;
    border-radius: var(--radius-sm);
  }

  .modal-body {
    width: 100%;
  }
`;
