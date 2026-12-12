import { css } from "styled-components";

export const cssTokens = css`
  :root,
  html[data-theme="light"] {
    /* Superfícies e Bordas (Escala Neutra Fria Suave) */
    --bg-app: #f8fafc;
    --bg-surface: #ffffff;
    --bg-elevated: #f1f5f9;
    --bg-muted: #e2e8f0;
    --border-subtle: #e2e8f0;
    --border-strong: #cbd5e1;
    --skeleton-base: #e2e8f0;
    --skeleton-highlight: #f1f5f9;

    /* Tipografia (Zero preto puro; WCAG AA >= 4.5:1) */
    --text-primary: #111827;
    --text-secondary: #475569;
    --text-muted: #64748b;
    --text-on-brand: #ffffff;

    /* Marca (DNA Verde FinControl calibrado: #15803d x #fff = 5.02:1) */
    --brand-primary: #15803d;
    --brand-primary-hover: #166534;
    --brand-accent: #16a34a;
    --brand-soft: rgba(21, 128, 61, 0.1);
    --focus-ring: rgba(21, 128, 61, 0.28);

    /* Semânticos Financeiros */
    --color-income: #15803d;
    --color-income-soft: #dcfce7;
    --color-expense: #dc2626;
    --color-expense-bg: #dc2626;
    --color-expense-hover: #b91c1c;
    --color-expense-soft: #fee2e2;
    --color-balance: #0369a1;
    --color-balance-soft: #e0f2fe;
    --color-warning: #b45309;
    --color-warning-soft: #fef3c7;

    /* Espaçamento (Base 4px — Gestalt Proximidade) */
    --space-1: 4px;
    --space-2: 8px;
    --space-3: 12px;
    --space-4: 16px;
    --space-5: 20px;
    --space-6: 24px;
    --space-8: 32px;

    /* Raios Padronizados */
    --radius-sm: 8px;
    --radius-md: 12px;
    --radius-lg: 16px;
    --radius-pill: 999px;

    /* Elevação Suave e Movimento */
    --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.06);
    --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);
    --shadow-lg: 0 12px 28px rgba(15, 23, 42, 0.14);
    --overlay-backdrop: rgba(15, 23, 42, 0.55);
    --transition-fast: 150ms ease;
    --transition-normal: 240ms ease;

    /* Escala de Camadas (z-index sem colisão) */
    --z-header: 100;
    --z-sidebar: 200;
    --z-dropdown: 400;
    --z-modal: 1000;
    --z-toast: 1200;
  }

  html[data-theme="dark"] {
    --bg-app: #0f1419;
    --bg-surface: #161d24;
    --bg-elevated: #1f2933;
    --bg-muted: #273340;
    --border-subtle: #2d3a48;
    --border-strong: #3e4e5e;
    --skeleton-base: #23303d;
    --skeleton-highlight: #314254;

    --text-primary: #f1f5f9;
    --text-secondary: #cbd5e1;
    --text-muted: #94a3b8;
    --text-on-brand: #ffffff;

    --brand-primary: #15803d;
    --brand-primary-hover: #166534;
    --brand-accent: #22c55e;
    --brand-soft: rgba(34, 197, 94, 0.16);
    --focus-ring: rgba(34, 197, 94, 0.35);

    --color-income: #4ade80;
    --color-income-soft: rgba(34, 197, 94, 0.16);
    --color-expense: #f87171;
    --color-expense-bg: #dc2626;
    --color-expense-hover: #b91c1c;
    --color-expense-soft: rgba(239, 68, 68, 0.16);
    --color-balance: #38bdf8;
    --color-balance-soft: rgba(56, 189, 248, 0.16);
    --color-warning: #fbbf24;
    --color-warning-soft: rgba(245, 158, 11, 0.16);

    --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.35);
    --shadow-md: 0 6px 16px rgba(0, 0, 0, 0.45);
    --shadow-lg: 0 16px 36px rgba(0, 0, 0, 0.6);
    --overlay-backdrop: rgba(3, 7, 18, 0.72);
  }
`;

export const themeTokens = {
  bg: {
    app: "var(--bg-app)",
    surface: "var(--bg-surface)",
    elevated: "var(--bg-elevated)",
    muted: "var(--bg-muted)",
  },
  border: {
    subtle: "var(--border-subtle)",
    strong: "var(--border-strong)",
  },
  skeleton: {
    base: "var(--skeleton-base)",
    highlight: "var(--skeleton-highlight)",
  },
  text: {
    primary: "var(--text-primary)",
    secondary: "var(--text-secondary)",
    muted: "var(--text-muted)",
    onBrand: "var(--text-on-brand)",
  },
  brand: {
    primary: "var(--brand-primary)",
    primaryHover: "var(--brand-primary-hover)",
    accent: "var(--brand-accent)",
    soft: "var(--brand-soft)",
    focusRing: "var(--focus-ring)",
  },
  semantic: {
    income: "var(--color-income)",
    incomeSoft: "var(--color-income-soft)",
    expense: "var(--color-expense)",
    expenseHover: "var(--color-expense-hover)",
    expenseSoft: "var(--color-expense-soft)",
    balance: "var(--color-balance)",
    balanceSoft: "var(--color-balance-soft)",
    warning: "var(--color-warning)",
    warningSoft: "var(--color-warning-soft)",
  },
  space: {
    s1: "var(--space-1)",
    s2: "var(--space-2)",
    s3: "var(--space-3)",
    s4: "var(--space-4)",
    s5: "var(--space-5)",
    s6: "var(--space-6)",
    s8: "var(--space-8)",
  },
  radius: {
    sm: "var(--radius-sm)",
    md: "var(--radius-md)",
    lg: "var(--radius-lg)",
    pill: "var(--radius-pill)",
  },
  shadow: {
    sm: "var(--shadow-sm)",
    md: "var(--shadow-md)",
    lg: "var(--shadow-lg)",
    backdrop: "var(--overlay-backdrop)",
  },
  transition: {
    fast: "var(--transition-fast)",
    normal: "var(--transition-normal)",
  },
  zIndex: {
    header: "var(--z-header)",
    sidebar: "var(--z-sidebar)",
    dropdown: "var(--z-dropdown)",
    modal: "var(--z-modal)",
    toast: "var(--z-toast)",
  },
} as const;

export type SemanticThemeTokens = typeof themeTokens;
