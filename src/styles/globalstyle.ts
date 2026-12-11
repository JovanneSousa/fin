import { createGlobalStyle } from "styled-components";
import { breakpoints } from "./utilStyles";
import { cssTokens } from "./tokens";

export const GlobalStyle = createGlobalStyle`
${cssTokens}

* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    font-family: lexend , sans-serif;
    list-style: none;
    text-decoration: none;
}


.main {
  width: 100%;
  max-height: 100vh;
  overflow-y: scroll;

  @media (max-width: ${breakpoints.tablet}) {
    padding-bottom: 76px;
  }
}

#root {
    min-height: 100vh;
    display: flex;
}

body {
    background: ${({ theme }) => theme.shiningGray};
    background-repeat: no-repeat;
    min-height: 100vh;
    position: relative;
    background-size: cover;
    color: ${({ theme }) => theme.textColor};
}

.flex {
  display: flex;
  gap: 8px;
}

.col {
    flex-direction: column;
    padding: 20px 0;
}

.grid-card {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--space-3);
    margin-bottom: var(--space-4);

    @media (max-width: ${breakpoints.tablet}) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--space-2);
    }
}

.button-container {
  display: flex;
  gap: 8px;
}

.container {
    max-width: ${breakpoints.containerMaxWidth};
    margin: 0 auto;
    padding: 16px;
    display: flex;
    justify-content: center;
    align-items:center;
    width: 100%;
    
    @media (max-width: ${breakpoints.tablet}) {
        padding: 15px;
    }
}

.relative {
    display: flex;
    width: ${breakpoints.containerMaxWidth};
    @media (max-width: ${breakpoints.tablet}) {
        position: relative;
    }
}

.shadow {
    box-shadow: var(--shadow-md);
}

form, .pag-wrapper, div {
    .input-wrapper {
      display: flex;
      flex-direction: column;
      margin-bottom: var(--space-4);
    }

    input,
    select,
    .input-span {
      padding: var(--space-3);
      font-size: 16px;
      border: 1px solid var(--border-subtle);
      outline: none;
      border-radius: var(--radius-md);
      background-color: var(--bg-elevated);
      color: var(--text-primary);
      font-weight: 500;
      width: 100%;
      transition:
        border-color var(--transition-fast),
        box-shadow var(--transition-fast);

      &:focus,
      &:focus-visible {
        border-color: var(--brand-primary);
        box-shadow: 0 0 0 3px var(--focus-ring);
      }
    }
  }

  .input-check {
  }

  tspan {
    @media (max-width: ${breakpoints.tablet}) {
      font-size: 10px;
    }
  }

  .tabular-nums {
    font-variant-numeric: tabular-nums;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;
