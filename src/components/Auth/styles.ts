import styled from "styled-components";
import { breakpoints } from "../../styles/utilStyles";

export const LoginSection = styled.section`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-md);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  width: 100%;
  max-width: 440px;
  display: flex;
  flex-direction: column;
  gap: var(--space-5);

  @media (max-width: ${breakpoints.tablet}) {
    padding: var(--space-5) var(--space-4);
  }

  .auth-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding-bottom: var(--space-4);
    border-bottom: 1px solid var(--border-subtle);
  }

  .auth-brand {
    display: flex;
    align-items: center;
    gap: var(--space-3);

    img {
      width: 38px;
      height: 38px;
      flex-shrink: 0;
    }

    .brand-title {
      display: block;
      font-size: 18px;
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1.2;
    }

    .brand-sub {
      font-size: 12px;
      color: var(--text-muted);
    }
  }

  .auth-actions {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    flex-shrink: 0;
  }

  .auth-theme-btn {
    width: 38px;
    height: 38px;
    min-width: 38px;
    padding: 0;
    margin: 0;
    border-radius: var(--radius-sm);
  }

  .form {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    position: relative;

    .title {
      font-size: 24px;
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1.2;
      margin-bottom: var(--space-1);
    }
  }

  .auth-error {
    display: block;
    background-color: var(--color-expense-soft);
    border: 1px solid var(--color-expense);
    color: var(--text-primary);
    border-radius: var(--radius-md);
    padding: var(--space-3);
    font-size: 13px;
    line-height: 1.4;
    margin-top: var(--space-2);
  }

  .forgot-btn {
    align-self: flex-end;
    background: transparent;
    border: none;
    color: var(--text-secondary);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    padding: var(--space-1) 0;
    margin-top: var(--space-2);
    transition: color var(--transition-fast);

    &:hover {
      color: var(--brand-accent);
      text-decoration: underline;
    }

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 2px;
      border-radius: 4px;
    }
  }

  .auth-divider {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    color: var(--text-muted);
    font-size: 12px;
    margin: var(--space-1) 0;

    &::before,
    &::after {
      content: "";
      flex: 1;
      height: 1px;
      background-color: var(--border-subtle);
    }
  }

  .login-visit {
    margin-top: 0;
  }

  .create-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    width: 100%;
    background: transparent;
    border: none;
    color: var(--text-secondary);
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    padding: var(--space-2);
    margin-top: var(--space-1);
    border-radius: var(--radius-sm);
    transition:
      color var(--transition-fast),
      background-color var(--transition-fast);

    &:hover {
      color: var(--brand-accent);
      background-color: var(--bg-elevated);
    }

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 2px;
    }
  }
`;
