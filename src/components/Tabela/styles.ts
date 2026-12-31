import styled, { css } from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { breakpoints } from "../../styles/utilStyles";

interface TableProps {
  rowHeight?: string;
  isMobile: boolean;
  tableHeight?: string;
}

export const TableWrapper = styled.div`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  width: 100%;
`;

export const StyledTable = styled.table.withConfig({
  shouldForwardProp: (props) =>
    !["rowHeight", "isMobile", "tableHeight"].includes(props),
})<TableProps>`
  background-color: var(--bg-surface);
  font-size: var(--fs-md);
  border-collapse: collapse;
  width: 100%;
  table-layout: fixed;
  color: var(--text-primary);

  .button-container {
    display: flex;
    gap: var(--space-2);
    justify-content: center;
    align-items: center;

    &.categorias {
      justify-content: flex-start;
      gap: var(--space-3);
      min-width: 0;

      p {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }

  thead th {
    background-color: var(--bg-elevated);
    color: var(--text-secondary);
    font-size: var(--fs-xs);
    font-weight: 600;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    border-bottom: 1px solid var(--border-subtle);
    height: 46px;
    padding: 0 var(--space-4);
    text-align: left;
    vertical-align: middle;
  }

  th.col-data {
    width: 124px;
  }

  th.col-categoria {
    width: 210px;
  }

  th.col-valor {
    width: 152px;
  }

  th.col-icone {
    width: 72px;
    text-align: center;
  }

  th.col-cor {
    width: 72px;
    text-align: center;
  }

  th.col-classificacao {
    width: 156px;
  }

  th.col-acoes {
    width: 104px;
    text-align: center;
  }

  .allocation-inline-select {
    width: 100%;
    max-width: 144px;
    min-height: 36px;
    padding: var(--space-1) var(--space-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    background-color: var(--bg-elevated);
    color: var(--text-primary);
    font-size: var(--fs-sm);
    font-family: inherit;
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 1px;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    @media (max-width: ${breakpoints.tablet}) {
      font-size: var(--fs-sm);
      min-height: 36px;
      padding: var(--space-1);
    }
  }

  tbody td {
    border-bottom: 1px solid var(--border-subtle);
    min-height: 56px;
    height: 56px;
    padding: var(--space-3) var(--space-4);
    text-align: left;
    vertical-align: middle;
    color: var(--text-primary);
    overflow-wrap: break-word;

    p {
      display: flex;
      align-items: center;
    }
  }

  tbody tr:last-child td {
    border-bottom: none;
  }

  tbody tr {
    transition: background-color var(--transition-fast);
  }

  .icone,
  .col-icone,
  .col-cor {
    text-align: center;
  }

  .th-sort-btn {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    background: transparent;
    border: none;
    padding: var(--space-1) var(--space-2);
    margin-left: calc(var(--space-2) * -1);
    border-radius: var(--radius-sm);
    color: inherit;
    font: inherit;
    text-transform: inherit;
    letter-spacing: inherit;
    cursor: pointer;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);

    &:hover {
      background-color: var(--bg-surface);
      color: var(--text-primary);
    }

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 2px;
      box-shadow: 0 0 0 3px var(--focus-ring);
    }
  }

  .data-wrapper {
    background-color: var(--bg-elevated);

    td {
      height: 28px;
      min-height: 28px;
      padding: var(--space-1) var(--space-3);
      font-size: var(--fs-xs);
      font-weight: 600;
      color: var(--text-secondary);
      border-bottom: 1px solid var(--border-subtle);
    }
  }

  .table-state-row td {
    height: auto;
    padding: var(--space-6) var(--space-4);
    border-bottom: none;
    text-align: center;
  }

  .despesa {
    color: var(--color-expense);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .receita {
    color: var(--color-income);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .cat {
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    margin-top: 2px;
  }

  .sem-categoria {
    color: var(--text-muted);
    font-style: italic;
  }

  @media (min-width: ${breakpoints.desktop}) {
    tbody tr:not(.data-wrapper):not(.table-state-row):hover {
      background-color: var(--bg-elevated);
    }
  }

  @media (max-width: ${breakpoints.tablet}) {
    font-size: var(--fs-sm);

    thead th {
      padding: var(--space-2);
      height: 42px;
    }

    tbody td {
      padding: var(--space-2);
      height: auto;
      min-height: 56px;
    }

    th.col-icone {
      width: 44px;
    }

    th.col-cor {
      width: 46px;
    }

    th.col-classificacao {
      width: 116px;
    }

    th.col-valor {
      width: 96px;
    }

    th.col-acoes {
      width: 104px;
      text-align: right;
    }

    .button-container {
      justify-content: flex-end;
    }

    &.categories-table {
      th.col-icone,
      td.col-icone,
      th.col-cor,
      td.col-cor {
        display: none;
      }

      th.col-classificacao {
        width: 124px;
      }

      th.col-acoes {
        width: 84px;
      }
    }
  }

  @media (max-width: 380px) {
    font-size: var(--fs-xs);

    thead th,
    tbody td {
      padding: 6px 4px;
    }

    th.col-icone {
      width: 38px;
    }

    th.col-cor {
      width: 40px;
    }

    th.col-valor {
      width: 82px;
    }

    th.col-acoes {
      width: 92px;
    }
  }
`;

export const MobileTxList = styled.div`
  padding: var(--space-2) var(--space-3) var(--space-3);
  background-color: var(--bg-app);

  .sort-chips {
    display: flex;
    gap: var(--space-2);
    padding: var(--space-2) 0 var(--space-1);
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 36px;
    padding: 0 var(--space-3);
    border-radius: var(--radius-pill);
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    color: var(--text-secondary);
    font-size: var(--fs-sm);
    font-weight: 600;
    cursor: pointer;

    &.active {
      color: var(--brand-accent);
      border-color: var(--brand-accent);
    }

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 2px;
    }
  }
`;

export const MobileTxDay = styled.div`
  position: sticky;
  top: 64px;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-1) var(--space-1);
  background-color: var(--bg-app);
  font-size: var(--fs-xs);
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--text-secondary);
`;

export const MobileTxRow = styled.article`
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) auto auto;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-1) var(--space-2) var(--space-3);
  margin-bottom: var(--space-2);
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);

  .tx-icon {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .tx-main {
    min-width: 0;
  }

  .tx-title {
    font-size: var(--fs-md);
    font-weight: 600;
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tx-sub {
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin-top: 2px;
  }

  .tx-value {
    font-size: var(--fs-md);
    font-weight: 700;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;

    &.despesa {
      color: var(--color-expense);
    }

    &.receita {
      color: var(--color-income);
    }
  }

  .row-actions {
    display: flex;
    gap: 0;
    justify-content: flex-end;
  }
`;

export const TableStateBox = styled.div`
  width: 100%;
  min-height: 156px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-2);

  .state-icon {
    font-size: var(--fs-2xl);
    color: var(--text-muted);

    &.is-error {
      color: var(--color-expense);
    }
  }

  .state-message {
    font-size: var(--fs-md);
    line-height: 1.45;
    color: var(--text-secondary);
    max-width: 360px;

    &.is-error {
      color: var(--color-expense);
      font-weight: 500;
    }
  }

  button {
    width: auto;
    margin: 0;
    padding: var(--space-2) var(--space-4);
    font-size: var(--fs-md);
  }
`;

interface RowActionButtonProps {
  $tone: "edit" | "delete" | "settle" | "refund";
}

export const RowActionButton = styled.button<RowActionButtonProps>`
  width: 36px;
  height: 36px;
  min-width: 36px;
  padding: 0;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  background-color: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: var(--fs-md);
  cursor: pointer;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast),
    box-shadow var(--transition-fast);

  ${({ $tone }) =>
    $tone === "edit"
      ? css`
          color: var(--text-secondary);

          &:hover:not(:disabled) {
            background-color: var(--bg-elevated);
            border-color: var(--border-subtle);
            color: var(--brand-accent);
          }
        `
      : $tone === "settle"
        ? css`
            color: var(--color-income);

            &:hover:not(:disabled) {
              background-color: var(--bg-elevated);
              border-color: var(--color-income);
            }
          `
        : $tone === "refund"
          ? css`
              color: var(--text-secondary);

              &:hover:not(:disabled) {
                background-color: var(--bg-elevated);
                border-color: var(--border-subtle);
                color: var(--text-primary);
              }
            `
          : css`
              color: var(--color-expense);

              &:hover:not(:disabled) {
                background-color: var(--color-expense-soft);
                border-color: var(--color-expense);
              }
            `}

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: 2px;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }

  @media (max-width: ${breakpoints.tablet}) {
    width: 44px;
    height: 44px;
    min-width: 44px;
    font-size: var(--fs-lg);
  }
`;

export const RowMenuPopover = styled.div`
  position: fixed;
  z-index: var(--z-dropdown);
  min-width: 172px;
  padding: var(--space-2);
  display: flex;
  flex-direction: column;
  gap: 2px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
`;

export const RowMenuItem = styled.button<{ $danger?: boolean }>`
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  min-height: 40px;
  padding: var(--space-2) var(--space-3);
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  font-size: var(--fs-md);
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  color: ${({ $danger }) =>
    $danger ? "var(--color-expense)" : "var(--text-primary)"};

  svg {
    width: 16px;
  }

  &:hover {
    background-color: ${({ $danger }) =>
      $danger ? "var(--color-expense-soft)" : "var(--bg-elevated)"};
  }

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: -2px;
  }

  @media (max-width: ${breakpoints.tablet}) {
    min-height: 48px;
  }
`;

export const RowSheetBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  background-color: var(--overlay-backdrop);
  display: flex;
  align-items: flex-end;
  justify-content: center;
`;

export const RowSheetPanel = styled.div`
  width: 100%;
  max-width: 480px;
  background-color: var(--bg-surface);
  border-top: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  box-shadow: var(--shadow-lg);
  padding: var(--space-3) var(--space-4)
    calc(var(--space-4) + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: var(--space-1);

  .sheet-handle {
    width: 36px;
    height: 4px;
    border-radius: var(--radius-pill);
    background-color: var(--border-strong);
    margin: 0 auto var(--space-2);
  }
`;

export const RowSheetHeader = styled.div`
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--text-secondary);
  padding: var(--space-1) var(--space-3) var(--space-2);
  border-bottom: 1px solid var(--border-subtle);
  margin-bottom: var(--space-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const TxMetaBadges = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
`;

export const TxMetaPill = styled.span<{ $variant?: "pending" | "card" | "refund" }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 7px;
  border-radius: var(--radius-pill);
  font-size: var(--fs-2xs);
  font-weight: 600;
  line-height: 1.3;
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-elevated);
  color: ${({ $variant }) =>
    $variant === "pending"
      ? "var(--color-expense)"
      : $variant === "refund"
        ? "var(--color-income)"
        : $variant === "card"
          ? "var(--brand-accent)"
          : "var(--text-secondary)"};
`;

const PerifericosTabela = styled.div`
  background-color: var(--bg-surface);
  width: 100%;
  padding: var(--space-4);

  button {
    margin: 0;
  }

  .input-wrapper {
    margin: 0;
    justify-content: center;
  }

  @media (max-width: ${breakpoints.tablet}) {
    padding: var(--space-3);
  }
`;

export const RodapeTabela = styled(PerifericosTabela)`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: var(--fs-md);
  color: var(--text-secondary);
  gap: var(--space-4);
  border-top: 1px solid var(--border-subtle);
  flex-wrap: wrap;

  .pag-wrapper {
    display: flex;
    gap: var(--space-4);
    align-items: center;
    flex-wrap: wrap;

    .input-wrapper {
      flex-direction: row;
      align-items: center;
      gap: var(--space-2);

      label {
        white-space: nowrap;
        font-size: var(--fs-sm);
        color: var(--text-secondary);
      }

      select {
        width: auto;
        min-width: 72px;
        padding: var(--space-2) var(--space-3);
        font-size: var(--fs-md);
        min-height: 38px;
      }
    }
  }

  .pag-counter {
    font-size: var(--fs-sm);
    color: var(--text-secondary);
    white-space: nowrap;
  }

  .pag-controls {
    display: flex;
    align-items: center;
    gap: var(--space-2);

    button {
      width: 36px;
      height: 36px;
      min-width: 36px;
      padding: 0;
    }
  }

  @media (max-width: ${breakpoints.tablet}) {
    flex-direction: column;
    align-items: stretch;
    gap: var(--space-3);

    .pag-wrapper {
      justify-content: space-between;

      .input-wrapper select {
        font-size: var(--fs-lg);
        min-height: 44px;
      }
    }

    .pag-controls {
      justify-content: center;

      button {
        width: 44px;
        height: 44px;
        min-width: 44px;
      }
    }
  }
`;

interface TopoProps {
  page: "categorias" | "transacoes";
}

export const StyledTopoTabela = styled(PerifericosTabela).withConfig({
  shouldForwardProp: (prop) => !["page"].includes(prop),
})<TopoProps>`
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: ${({ page }) =>
    page === "categorias" ? "var(--space-4)" : "var(--space-4) var(--space-4) 0"};
  border-bottom: 1px solid var(--border-subtle);

  .toolbar-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    width: 100%;
    flex-wrap: wrap;
  }

  .toolbar-left {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-wrap: wrap;
  }

  .toolbar-right {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex: 1 1 280px;
    justify-content: flex-end;
    min-width: 0;
    flex-wrap: wrap;
  }

  .type-select-wrapper {
    min-width: 144px;

    select {
      min-height: 40px;
      padding: var(--space-2) var(--space-3);
      font-size: var(--fs-md);
      background-color: var(--bg-elevated);
      color: var(--text-primary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);

      option {
        background-color: var(--bg-surface);
        color: var(--text-primary);
      }
    }
  }

  .category-tabs {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);

    button {
      width: auto;
      min-height: 40px;
      padding: var(--space-2) var(--space-4);
      font-size: var(--fs-md);
    }
  }

  .toolbar-cta {
    width: auto;
    min-height: 40px;
    padding: var(--space-2) var(--space-4);
    font-size: var(--fs-md);
    white-space: nowrap;
  }

  button.transacao {
    width: 40px;
    height: 40px;
    min-width: 40px;
    padding: 0;
    border-radius: var(--radius-md);
    position: relative;
  }

  @media (max-width: ${breakpoints.tablet}) {
    padding: ${({ page }) =>
      page === "categorias"
        ? "var(--space-3)"
        : "var(--space-3) var(--space-3) 0"};

    .toolbar-row {
      gap: var(--space-2);
    }

    .toolbar-left {
      width: 100%;
      justify-content: space-between;
    }

    .toolbar-right {
      width: 100%;
      flex: 1 1 100%;
      justify-content: space-between;
    }

    .type-select-wrapper {
      flex: 1 1 auto;

      select {
        font-size: var(--fs-lg);
        min-height: 44px;
      }
    }

    .category-tabs {
      width: 100%;

      button {
        flex: 1;
        min-height: 44px;
      }
    }

    .toolbar-cta {
      min-height: 44px;
    }

    button.transacao {
      width: 44px;
      height: 44px;
      min-width: 44px;
    }
  }
`;

export const SearchFieldWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 220px;
  max-width: 420px;
  min-width: 0;

  input.search {
    width: 100%;
    min-height: 40px;
    padding: var(--space-2) 40px var(--space-2) var(--space-3);
    font-size: var(--fs-md);
    border-radius: var(--radius-md);
    background-color: var(--bg-elevated);
    color: var(--text-primary);
    border: 1px solid var(--border-subtle);

    &::placeholder {
      color: var(--text-muted);
    }
  }

  .search-indicator {
    position: absolute;
    right: 12px;
    color: var(--text-muted);
    pointer-events: none;
    font-size: var(--fs-md);
  }

  .search-clear-btn {
    position: absolute;
    right: 4px;
    width: 32px;
    height: 32px;
    min-width: 32px;
    padding: 0;
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);

    &:hover {
      background-color: var(--bg-surface);
      color: var(--text-primary);
    }

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 2px;
      box-shadow: 0 0 0 3px var(--focus-ring);
    }
  }

  @media (max-width: ${breakpoints.tablet}) {
    flex: 1 1 100%;
    max-width: 100%;

    input.search {
      font-size: var(--fs-lg);
      min-height: 44px;
      padding-right: 44px;
    }

    .search-clear-btn {
      width: 36px;
      height: 36px;
      min-width: 36px;
    }
  }
`;

interface StyledArrowFilterProps {
  isActive: boolean;
}

export const StyledArrowFilter = styled(FontAwesomeIcon).withConfig({
  shouldForwardProp: (props) => !["isActive"].includes(props),
})<StyledArrowFilterProps>`
  opacity: ${({ isActive }) => (isActive ? 1 : 0.45)};
  color: ${({ isActive }) =>
    isActive ? "var(--brand-accent)" : "var(--text-muted)"};
  transition:
    opacity var(--transition-fast),
    color var(--transition-fast),
    transform var(--transition-base);

  &.rotate {
    transform: rotate(-180deg);
  }
`;
