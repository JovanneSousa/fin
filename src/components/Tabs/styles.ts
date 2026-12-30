import styled from "styled-components";

export const UnderlineTabsBar = styled.div<{ $mobileCols?: number }>`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--space-1);
  width: 100%;
  border-bottom: 1px solid var(--border-subtle);
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  ${({ $mobileCols }) =>
    $mobileCols
      ? `
  @media (max-width: 768px) {
    display: grid;
    grid-template-columns: repeat(${$mobileCols}, minmax(0, 1fr));
    gap: 0;
    overflow-x: visible;
  }
`
      : ""}
`;

export const UnderlineTabButton = styled.button<{ $active?: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  min-height: 44px;
  min-width: 0;
  flex-shrink: 0;
  border: none;
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  font-size: var(--fs-md);
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  cursor: pointer;
  white-space: nowrap;
  background: transparent;
  color: ${({ $active }) =>
    $active ? "var(--brand-accent)" : "var(--text-secondary)"};
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast);

  &::after {
    content: "";
    position: absolute;
    left: var(--space-2);
    right: var(--space-2);
    bottom: -1px;
    height: 2px;
    border-radius: var(--radius-pill);
    background-color: ${({ $active }) =>
      $active ? "var(--brand-accent)" : "transparent"};
    transition: background-color var(--transition-fast);
  }

  svg {
    font-size: var(--fs-sm);
    opacity: ${({ $active }) => ($active ? 1 : 0.75)};
  }

  &:hover {
    background-color: var(--bg-elevated);
    color: ${({ $active }) =>
      $active ? "var(--brand-accent)" : "var(--text-primary)"};
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: -2px;
  }

  @media (max-width: 768px) {
    min-height: 44px;
    padding: var(--space-2) var(--space-2);
    font-size: var(--fs-sm);
    gap: var(--space-1);

    &::after {
      left: var(--space-1);
      right: var(--space-1);
    }
  }

  @media (max-width: 420px) {
    font-size: var(--fs-xs);
  }
`;
