import styled from "styled-components";
import { breakpoints } from "../../styles/utilStyles";

export const ContainerDetails = styled.div`
  background-color: var(--bg-surface);
  width: 100%;

  p {
    font-size: 18px;
    font-weight: 600;
    text-align: center;
  }

  form {
    padding: 0;

    &.is-editing {
      input {
        background-color: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
      }
    }
  }

  .button-container {
    display: flex;
    gap: var(--space-3);
  }
`;

export const NewSection = styled.section`
  background-color: var(--bg-surface);
  width: 100%;
  position: relative;

  .items,
  .all-items {
    padding: var(--space-3) 0;
    width: 100%;
    display: flex;
    gap: var(--space-2);
    align-items: center;
    justify-content: flex-start;

    button.more-picker-btn {
      border-radius: 50%;
      width: 36px;
      height: 36px;
      min-width: 36px;
      padding: 0;
      margin: 0;
    }

    .all-items {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      position: absolute;
      top: 0;
      left: 0;
      width: auto;
      padding: var(--space-4);
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-subtle);
      z-index: var(--z-dropdown);
      background-color: var(--bg-surface);
      box-shadow: var(--shadow-lg);

      opacity: 0;
      pointer-events: none;
      transform: translateY(-8px);
      transition:
        opacity var(--transition-normal),
        transform var(--transition-normal),
        visibility var(--transition-normal);
      visibility: hidden;

      &.is-visible {
        opacity: 1;
        transform: translateY(0);
        pointer-events: auto;
        visibility: visible;
      }
    }
  }

  .items {
    position: relative;
    min-height: 60px;
  }

  .type {
    margin: var(--space-4) 0;
  }

  label {
    font-size: 14px;
    color: var(--text-secondary);
    font-weight: 500;
  }

  .button-wrapper {
    display: flex;
    justify-content: space-between;
    gap: var(--space-4);
  }

  .flex {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--space-4);
    padding-bottom: var(--space-3);

    .flex {
      padding: 0;
    }

    .label {
      font-size: 14px;
      font-weight: 500;
      color: var(--text-secondary);
      align-self: flex-start;
    }

    &.column {
      flex-direction: column;
      flex: 1;
      min-width: 0;
      gap: var(--space-2);
    }

    @media (max-width: ${breakpoints.tablet}) {
      flex-direction: column;
    }
  }

  .padding {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    padding: var(--space-5) var(--space-6) var(--space-6);

    @media (max-width: ${breakpoints.tablet}) {
      padding: var(--space-4);
    }
  }
`;

export const SegmentedGroup = styled.div`
  display: flex;
  gap: var(--space-1);
  padding: 4px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-elevated);
  margin-bottom: var(--space-3);
`;

export const SegmentedOption = styled.button<{ $active: boolean }>`
  flex: 1;
  border: none;
  border-radius: var(--radius-sm);
  padding: 8px 10px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background-color: ${({ $active }) =>
    $active ? "var(--brand-primary)" : "transparent"};
  color: ${({ $active }) =>
    $active ? "var(--text-on-brand)" : "var(--text-secondary)"};
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast);

  &:hover:not(:disabled) {
    color: ${({ $active }) =>
      $active ? "var(--text-on-brand)" : "var(--text-primary)"};
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const TagPickerWrapper = styled.div`
  margin-bottom: var(--space-3);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
`;

export const TagChipsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

export const TagChipButton = styled.button<{ $selected: boolean }>`
  border: 1px solid
    ${({ $selected }) =>
      $selected ? "var(--brand-primary)" : "var(--border-subtle)"};
  background-color: ${({ $selected }) =>
    $selected ? "var(--brand-primary)" : "var(--bg-elevated)"};
  color: ${({ $selected }) =>
    $selected ? "var(--text-on-brand)" : "var(--text-secondary)"};
  border-radius: var(--radius-pill);
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const TagQuickAddRow = styled.div`
  display: flex;
  gap: var(--space-2);
  align-items: center;

  input {
    flex: 1;
    padding: 8px 12px;
    font-size: 16px;
  }
`;

export const InlineFieldRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);

  @media (max-width: ${breakpoints.tablet}) {
    grid-template-columns: 1fr;
  }
`;

export const MetaInfoBanner = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  margin-bottom: var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-elevated);
  font-size: 13px;
  color: var(--text-secondary);

  strong {
    color: var(--text-primary);
  }
`;
