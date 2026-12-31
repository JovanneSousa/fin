import styled from "styled-components";
import { toastSlideIn } from "../../styles/animations";
import type { ToastTone } from "./ToastContext";

export const ToastStack = styled.div`
  position: fixed;
  bottom: var(--space-5);
  right: var(--space-5);
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column-reverse;
  gap: var(--space-2);
  width: min(380px, calc(100vw - var(--space-8)));
  pointer-events: none;

  @media (max-width: 768px) {
    bottom: 84px;
    right: var(--space-3);
    left: var(--space-3);
    width: auto;
  }
`;

export const ToastCard = styled.div<{ $tone: ToastTone }>`
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background-color: var(--bg-surface);
  border: 1px solid
    ${({ $tone }) =>
      $tone === "error"
        ? "var(--color-expense)"
        : $tone === "success"
          ? "var(--color-income)"
          : "var(--brand-accent)"};
  border-left-width: 4px;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  color: var(--text-primary);
  font-size: var(--fs-sm);
  line-height: var(--lh-normal);
  animation: ${toastSlideIn} 180ms ease-out;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  .toast-icon {
    margin-top: 2px;
    flex-shrink: 0;
    color: ${({ $tone }) =>
      $tone === "error"
        ? "var(--color-expense)"
        : $tone === "success"
          ? "var(--color-income)"
          : "var(--brand-accent)"};
  }

  .toast-msg {
    flex: 1;
    min-width: 0;
    word-break: break-word;
  }

  .toast-close {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
    transition: background-color var(--transition-fast), color var(--transition-fast);

    &:hover {
      background: var(--bg-elevated);
      color: var(--text-primary);
    }

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 1px;
    }
  }
`;
