import styled from "styled-components";
import { breakpoints } from "../../styles/utilStyles";
import { fadeIn, modalScaleIn } from "../../styles/animations";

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
  animation: ${fadeIn} 150ms ease-out;

  .modal {
    background-color: var(--bg-surface);
    color: var(--text-primary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    width: 100%;
    max-width: ${({ $maxWidth }) => $maxWidth};
    max-height: calc(100vh - 32px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    outline: none;
    animation: ${modalScaleIn} 180ms ease-out;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;

    .modal {
      animation: none;
    }
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-4) var(--space-5);
    border-bottom: 1px solid var(--border-subtle);
    flex-shrink: 0;

    @media (max-width: ${breakpoints.tablet}) {
      padding: var(--space-4);
    }
  }

  .modal-title {
    font-size: var(--fs-xl);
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
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
  }
`;
