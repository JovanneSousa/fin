import styled from "styled-components";
import { breakpoints } from "../../styles/utilStyles";

export const CustomizerWrapper = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
`;

export const TriggerButton = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  min-width: 38px;
  padding: 0;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  background-color: transparent;
  color: var(--text-secondary);
  font-size: var(--fs-md);
  cursor: pointer;
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast),
    border-color var(--transition-fast);

  &:hover {
    background-color: var(--bg-elevated);
    color: var(--text-primary);
  }

  &[aria-expanded="true"] {
    background-color: var(--brand-soft);
    color: var(--brand-accent);
    border-color: var(--border-subtle);
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }

  .active-swatch-dot {
    position: absolute;
    right: 5px;
    bottom: 5px;
    width: 8px;
    height: 8px;
    border-radius: var(--radius-pill);
    background-color: var(--brand-accent);
    border: 1.5px solid var(--bg-surface);
  }

  @media (max-width: ${breakpoints.tablet}) {
    width: 44px;
    height: 44px;
    min-width: 44px;
  }
`;

export const PopoverPanel = styled.div`
  position: absolute;
  top: calc(100% + var(--space-2));
  right: 0;
  width: min(312px, calc(100vw - 24px));
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: var(--space-4);
  z-index: var(--z-dropdown);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  @media (max-width: ${breakpoints.tablet}) {
    position: fixed;
    top: 68px;
    left: var(--space-3);
    right: var(--space-3);
    width: auto;
    max-width: 320px;
    margin-left: auto;
    z-index: var(--z-modal);
  }

  .popover-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .popover-title {
    font-size: var(--fs-md);
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.2;
  }

  .popover-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border: none;
    border-radius: var(--radius-sm);
    background-color: transparent;
    color: var(--text-secondary);
    cursor: pointer;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);

    &:hover {
      background-color: var(--bg-elevated);
      color: var(--text-primary);
    }

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 2px;
    }

    @media (max-width: ${breakpoints.tablet}) {
      width: 36px;
      height: 36px;
    }
  }

  .section {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .section-label {
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-muted);
    letter-spacing: 0.02em;
  }

  .mode-group {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);
    padding: var(--space-1);
    background-color: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }

  .mode-option {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    min-height: 36px;
    padding: var(--space-2) var(--space-3);
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background-color: transparent;
    color: var(--text-secondary);
    font-size: var(--fs-sm);
    font-weight: 500;
    cursor: pointer;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast),
      border-color var(--transition-fast),
      box-shadow var(--transition-fast);

    &:hover:not([aria-checked="true"]) {
      color: var(--text-primary);
      background-color: var(--bg-muted);
    }

    &[aria-checked="true"] {
      background-color: var(--bg-surface);
      color: var(--text-primary);
      border-color: var(--border-subtle);
      box-shadow: var(--shadow-sm);
      font-weight: 600;
    }

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 2px;
    }

    @media (max-width: ${breakpoints.tablet}) {
      min-height: 44px;
    }
  }

  .palette-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);
  }

  .palette-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    min-height: 40px;
    min-width: 0;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background-color: var(--bg-app);
    color: var(--text-primary);
    text-align: left;
    cursor: pointer;
    transition:
      border-color var(--transition-fast),
      background-color var(--transition-fast),
      box-shadow var(--transition-fast);

    &:hover {
      border-color: var(--border-strong);
      background-color: var(--bg-elevated);
    }

    &[aria-checked="true"] {
      border-color: var(--brand-accent);
      background-color: var(--brand-soft);
      box-shadow: 0 0 0 1px var(--brand-accent);
    }

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 2px;
    }

    @media (max-width: ${breakpoints.tablet}) {
      min-height: 44px;
    }
  }

  .palette-option-main {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-width: 0;
  }

  .swatch-dot {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    border-radius: var(--radius-pill);
    background-color: var(--preview-primary);
    border: 1px solid var(--border-subtle);
  }

  .palette-check {
    font-size: var(--fs-xs);
    color: var(--brand-accent);
    flex-shrink: 0;
  }

  .palette-name {
    font-size: var(--fs-sm);
    font-weight: 500;
    color: var(--text-primary);
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;
