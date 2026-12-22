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
    --text-muted: #5b6b82;
    --text-on-brand: #ffffff;

    /* Marca (DNA Verde FinControl calibrado: #15803d x #fff = 5.02:1) */
    --brand-primary: #15803d;
    --brand-primary-hover: #166534;
    --brand-accent: #15803d;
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

    /* Tipografia: Inter (UI/números) + Lexend (títulos/marca) */
    --font-ui: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
    --font-display: "Lexend", "Inter", system-ui, sans-serif;

    /* Escala tipográfica (rem, base 16px) */
    --fs-2xs: 0.6875rem; /* 11 */
    --fs-xs: 0.75rem; /* 12 */
    --fs-sm: 0.8125rem; /* 13 */
    --fs-md: 0.875rem; /* 14 */
    --fs-lg: 1rem; /* 16 */
    --fs-xl: 1.125rem; /* 18 */
    --fs-2xl: 1.375rem; /* 22 */
    --fs-3xl: 1.75rem; /* 28 */
    --lh-tight: 1.2;
    --lh-normal: 1.45;
  }

  @media (min-width: 769px) {
    :root,
    html[data-theme="light"] {
      --fs-xl: 1.25rem; /* 20 */
      --fs-3xl: 2rem; /* 32 */
    }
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

  /* -- Paleta Rosa Quartzo (WCAG AA >= 4.5:1) -- */
  html[data-palette="rose"] {
    --bg-app: #fdf7f9;
    --bg-surface: #ffffff;
    --bg-elevated: #faecf1;
    --bg-muted: #f3dce5;
    --border-subtle: #eed3de;
    --border-strong: #dfb5c6;
    --skeleton-base: #f3dce5;
    --skeleton-highlight: #faecf1;

    --text-primary: #1f1218;
    --text-secondary: #5e4350;
    --text-muted: #755666;

    --brand-primary: #be185d;
    --brand-primary-hover: #9d174d;
    --brand-accent: #be185d;
    --brand-soft: rgba(190, 24, 93, 0.1);
    --focus-ring: rgba(190, 24, 93, 0.28);
  }

  html[data-theme="dark"][data-palette="rose"] {
    --bg-app: #140f13;
    --bg-surface: #1c151b;
    --bg-elevated: #271d25;
    --bg-muted: #342632;
    --border-subtle: #3d2c3b;
    --border-strong: #523b4f;
    --skeleton-base: #2a1f28;
    --skeleton-highlight: #3a2b38;

    --text-primary: #fdf2f8;
    --text-secondary: #d6bec9;
    --text-muted: #b093a2;

    --brand-primary: #be185d;
    --brand-primary-hover: #9d174d;
    --brand-accent: #f472b6;
    --brand-soft: rgba(244, 114, 182, 0.16);
    --focus-ring: rgba(244, 114, 182, 0.35);
  }

  /* -- Paleta Lavanda (WCAG AA >= 4.5:1) -- */
  html[data-palette="violet"] {
    --bg-app: #f8f7fd;
    --bg-surface: #ffffff;
    --bg-elevated: #f1eefb;
    --bg-muted: #e4def7;
    --border-subtle: #ded7f2;
    --border-strong: #c5bae8;
    --skeleton-base: #e4def7;
    --skeleton-highlight: #f1eefb;

    --text-primary: #171326;
    --text-secondary: #4f4668;
    --text-muted: #655c82;

    --brand-primary: #6d28d9;
    --brand-primary-hover: #5b21b6;
    --brand-accent: #6d28d9;
    --brand-soft: rgba(109, 40, 217, 0.1);
    --focus-ring: rgba(109, 40, 217, 0.28);
  }

  html[data-theme="dark"][data-palette="violet"] {
    --bg-app: #11101a;
    --bg-surface: #181624;
    --bg-elevated: #221f33;
    --bg-muted: #2d2942;
    --border-subtle: #36314f;
    --border-strong: #4a436b;
    --skeleton-base: #252236;
    --skeleton-highlight: #34304c;

    --text-primary: #f5f3ff;
    --text-secondary: #cbc4e0;
    --text-muted: #a197bd;

    --brand-primary: #6d28d9;
    --brand-primary-hover: #5b21b6;
    --brand-accent: #a78bfa;
    --brand-soft: rgba(167, 139, 250, 0.16);
    --focus-ring: rgba(167, 139, 250, 0.35);
  }

  /* -- Paleta Oceano (WCAG AA >= 4.5:1) -- */
  html[data-palette="ocean"] {
    --bg-app: #f4f8fc;
    --bg-surface: #ffffff;
    --bg-elevated: #eaf2fa;
    --bg-muted: #dbe8f5;
    --border-subtle: #d4e3f2;
    --border-strong: #b6cee6;
    --skeleton-base: #dbe8f5;
    --skeleton-highlight: #eaf2fa;

    --text-primary: #0f172a;
    --text-secondary: #475569;
    --text-muted: #5d6f85;

    --brand-primary: #1d4ed8;
    --brand-primary-hover: #1e40af;
    --brand-accent: #1d4ed8;
    --brand-soft: rgba(29, 78, 216, 0.1);
    --focus-ring: rgba(29, 78, 216, 0.28);
  }

  html[data-theme="dark"][data-palette="ocean"] {
    --bg-app: #0c131d;
    --bg-surface: #121c2a;
    --bg-elevated: #1a2739;
    --bg-muted: #23344b;
    --border-subtle: #2a3d56;
    --border-strong: #3b5373;
    --skeleton-base: #1d2b3e;
    --skeleton-highlight: #2a3d57;

    --text-primary: #f0f7ff;
    --text-secondary: #c5d5e8;
    --text-muted: #93abc7;

    --brand-primary: #1d4ed8;
    --brand-primary-hover: #1e40af;
    --brand-accent: #60a5fa;
    --brand-soft: rgba(96, 165, 250, 0.16);
    --focus-ring: rgba(96, 165, 250, 0.35);
  }

  /* -- Paleta Terracota (WCAG AA >= 4.5:1) -- */
  html[data-palette="amber"] {
    --bg-app: #fbf8f4;
    --bg-surface: #ffffff;
    --bg-elevated: #f6efe6;
    --bg-muted: #ece1d3;
    --border-subtle: #e7dac9;
    --border-strong: #d5c1a8;
    --skeleton-base: #ece1d3;
    --skeleton-highlight: #f6efe6;

    --text-primary: #1c140d;
    --text-secondary: #5c4d3e;
    --text-muted: #705f4f;

    --brand-primary: #b45309;
    --brand-primary-hover: #92400e;
    --brand-accent: #a14908;
    --brand-soft: rgba(180, 83, 9, 0.1);
    --focus-ring: rgba(180, 83, 9, 0.28);
  }

  html[data-theme="dark"][data-palette="amber"] {
    --bg-app: #16120e;
    --bg-surface: #1f1914;
    --bg-elevated: #2a221b;
    --bg-muted: #382d24;
    --border-subtle: #42352a;
    --border-strong: #59483a;
    --skeleton-base: #2d251d;
    --skeleton-highlight: #3e3328;

    --text-primary: #fef8f0;
    --text-secondary: #d6c7b8;
    --text-muted: #ad9b89;

    --brand-primary: #b45309;
    --brand-primary-hover: #92400e;
    --brand-accent: #fbbf24;
    --brand-soft: rgba(251, 191, 36, 0.16);
    --focus-ring: rgba(251, 191, 36, 0.35);
  }

  /* -- Paleta Turquesa (WCAG AA >= 4.5:1) -- */
  html[data-palette="teal"] {
    --bg-app: #f4fafa;
    --bg-surface: #ffffff;
    --bg-elevated: #e9f5f4;
    --bg-muted: #d7ebe9;
    --border-subtle: #cde4e2;
    --border-strong: #acd0cd;
    --skeleton-base: #d7ebe9;
    --skeleton-highlight: #e9f5f4;

    --text-primary: #0f1e1f;
    --text-secondary: #445c5e;
    --text-muted: #567073;

    --brand-primary: #0f766e;
    --brand-primary-hover: #115e59;
    --brand-accent: #0f766e;
    --brand-soft: rgba(15, 118, 110, 0.1);
    --focus-ring: rgba(15, 118, 110, 0.28);
  }

  html[data-theme="dark"][data-palette="teal"] {
    --bg-app: #0c1516;
    --bg-surface: #121f21;
    --bg-elevated: #1a2c2f;
    --bg-muted: #243b3f;
    --border-subtle: #2b454a;
    --border-strong: #3d6066;
    --skeleton-base: #1c2f32;
    --skeleton-highlight: #294347;

    --text-primary: #f0fdfa;
    --text-secondary: #bdd6d4;
    --text-muted: #8fb0ad;

    --brand-primary: #0f766e;
    --brand-primary-hover: #115e59;
    --brand-accent: #2dd4bf;
    --brand-soft: rgba(45, 212, 191, 0.16);
    --focus-ring: rgba(45, 212, 191, 0.35);
  }

  /* -- Swatches de preview das paletas (sem hex literal em componentes) -- */
  [data-palette-preview="emerald"] {
    --preview-primary: #15803d;
  }

  [data-palette-preview="rose"] {
    --preview-primary: #be185d;
  }

  [data-palette-preview="violet"] {
    --preview-primary: #6d28d9;
  }

  [data-palette-preview="ocean"] {
    --preview-primary: #1d4ed8;
  }

  [data-palette-preview="amber"] {
    --preview-primary: #b45309;
  }

  [data-palette-preview="teal"] {
    --preview-primary: #0f766e;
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
