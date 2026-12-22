import styled from "styled-components";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { breakpoints } from "../../styles/utilStyles";

interface PropsOpen {
  isOpen: boolean;
}

export const SideBarSection = styled.aside.withConfig({
  shouldForwardProp: (prop) => !["isOpen"].includes(prop),
})<PropsOpen>`
  background-color: var(--bg-surface);
  border-right: 1px solid var(--border-subtle);
  padding: var(--space-3) 0;
  position: relative;
  z-index: var(--z-sidebar);
  width: ${({ isOpen }) => (isOpen ? "260px" : "80px")};
  flex-shrink: 0;
  transition: width var(--transition-normal);

  .text-container {
    opacity: ${({ isOpen }) => (isOpen ? 1 : 0)};
    transform: translateX(${({ isOpen }) => (isOpen ? "0" : "-8px")});
    transition:
      opacity var(--transition-fast),
      transform var(--transition-normal);
    white-space: nowrap;
    overflow: hidden;
  }

  .toggle {
    position: absolute;
    right: -14px;
    top: 64px;
    width: 28px;
    height: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background-color: var(--bg-surface);
    color: var(--text-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: 50%;
    box-shadow: var(--shadow-sm);
    cursor: pointer;
    z-index: 2;
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast),
      transform var(--transition-normal),
      box-shadow var(--transition-fast);

    &:hover {
      background-color: var(--bg-elevated);
      color: var(--text-primary);
    }

    &:focus-visible {
      outline: 2px solid var(--brand-accent);
      outline-offset: 2px;
      box-shadow: 0 0 0 3px var(--focus-ring);
    }

    &.open {
      transform: rotate(0deg);
    }

    &.closed {
      transform: rotate(180deg);
    }
  }

  nav .ul-menu {
    display: flex;
    flex-direction: column;
    gap: 2px;

    > li {
      display: flex;
      border-left: 3px solid transparent;
      color: var(--text-secondary);
      transition:
        background-color var(--transition-fast),
        color var(--transition-fast),
        border-color var(--transition-fast);

      &.is-active {
        border-left-color: var(--brand-accent);
        color: var(--brand-accent);
        background-color: var(--bg-elevated);
        font-weight: 600;
      }

      &:hover:not(.mobile-new-slot) {
        background-color: var(--bg-elevated);
        color: var(--text-primary);
      }

      &.is-active:hover {
        color: var(--brand-accent);
      }
    }
  }

  .nav-label {
    font-size: var(--fs-md);
    white-space: nowrap;
  }

  @media (max-width: ${breakpoints.tablet}) {
    position: fixed;
    top: auto;
    bottom: 0;
    left: 0;
    padding: 0;
    width: 100%;
    height: 64px;
    border-right: none;
    border-top: 1px solid var(--border-subtle);
    box-shadow: var(--shadow-md);
    display: flex;
    align-items: center;

    .toggle {
      display: none;
    }

    nav {
      width: 100%;
      height: 100%;
    }

    nav .ul-menu {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      align-items: center;
      width: 100%;
      height: 100%;
      gap: 0;

      > li {
        height: 100%;
        border-left: none;
        border-top: 2px solid transparent;
        justify-content: center;
        align-items: center;

        &.is-active {
          border-left: none;
          border-top-color: var(--brand-accent);
          background-color: transparent;
          color: var(--brand-accent);
        }

        &:hover {
          background-color: transparent;
        }
      }
    }

    .nav-label {
      font-size: var(--fs-2xs);
      line-height: 1.1;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    padding-bottom: env(safe-area-inset-bottom);
    height: calc(64px + env(safe-area-inset-bottom));

    .mais-slot {
      position: relative;
    }

    .mais-btn {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 4px 2px;
      background: transparent;
      border: none;
      color: inherit;
      cursor: pointer;

      &:focus-visible {
        outline: 2px solid var(--brand-accent);
        outline-offset: -2px;
      }
    }

    .mais-menu {
      position: absolute;
      right: var(--space-2);
      bottom: calc(100% + 10px);
      min-width: 188px;
      padding: var(--space-2);
      display: flex;
      flex-direction: column;
      gap: 2px;
      background-color: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: translateY(6px);
      transition:
        opacity var(--transition-fast),
        transform var(--transition-fast),
        visibility var(--transition-fast);

      &.open {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        transform: translateY(0);
      }

      a,
      .mais-action {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        width: 100%;
        min-height: 44px;
        padding: var(--space-2) var(--space-3);
        border: none;
        border-radius: var(--radius-sm);
        background: transparent;
        color: var(--text-primary);
        font-size: var(--fs-md);
        font-weight: 500;
        text-align: left;
        cursor: pointer;

        &:hover {
          background-color: var(--bg-elevated);
        }

        &:focus-visible {
          outline: 2px solid var(--brand-accent);
          outline-offset: -2px;
        }

        &.active {
          color: var(--brand-accent);
          background-color: var(--bg-elevated);
        }
      }
    }
  }
`;

interface StyledIconProps {
  padding: "zero" | "default";
  color?: string;
}

export const StyledIcon = styled(FontAwesomeIcon).withConfig({
  shouldForwardProp: (prop) => !["padding", "color"].includes(prop),
})<StyledIconProps>`
  padding: ${({ padding }) => (padding === "zero" ? "0" : "12px 22px")};
  color: ${({ color }) => (color ? color : "inherit")};

  @media (max-width: ${breakpoints.tablet}) {
    padding: 0;
    font-size: var(--fs-lg);
  }
`;

export const ButtonContainer = styled.div`
  padding: var(--space-3);
  display: flex;
  flex-direction: column;
  position: relative;

  .desktop-new-btn {
    margin: 0;
    height: 42px;
  }

  .mobile-fab {
    margin: 0;
    width: 44px;
    height: 44px;
    min-width: 44px;
    padding: 0;
    border-radius: var(--radius-md);
  }

  .menu-novo {
    position: absolute;
    top: calc(100% - 4px);
    left: var(--space-3);
    background-color: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    box-shadow: var(--shadow-lg);
    width: 220px;
    z-index: var(--z-dropdown);
    border-radius: var(--radius-md);
    padding: var(--space-2);

    opacity: 0;
    pointer-events: none;
    transform: translateY(-6px);
    transition:
      opacity var(--transition-fast),
      transform var(--transition-fast),
      visibility var(--transition-fast);
    visibility: hidden;

    ul {
      display: flex;
      flex-direction: column;
      gap: 2px;
      width: 100%;

      li {
        border: none;
        width: 100%;
      }
    }

    .menu-novo-item {
      width: 100%;
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3);
      border: none;
      border-radius: var(--radius-sm);
      background-color: transparent;
      color: var(--text-primary);
      font-size: var(--fs-md);
      font-weight: 500;
      cursor: pointer;
      text-align: left;
      transition: background-color var(--transition-fast);

      &:hover {
        background-color: var(--bg-elevated);
      }

      &:focus-visible {
        outline: 2px solid var(--brand-accent);
        outline-offset: 2px;
      }
    }

    &.new-active {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
      visibility: visible;
    }
  }

  @media (max-width: ${breakpoints.tablet}) {
    padding: 0;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;

    .menu-novo {
      top: auto;
      bottom: calc(100% + 10px);
      left: 50%;
      transform: translate(-50%, 6px);

      &.new-active {
        transform: translate(-50%, 0);
      }
    }
  }
`;

export const Logo = styled.div`
  display: flex;
  gap: var(--space-3);
  align-items: center;
  padding: var(--space-1) var(--space-4) var(--space-3);

  img {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
  }

  .brand-name {
    display: block;
    font-size: var(--fs-xl);
    font-weight: 700;
    color: var(--text-primary);
    line-height: 1.2;
  }

  p {
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  @media (max-width: ${breakpoints.tablet}) {
    display: none;
  }
`;

export const StyledLink = styled(Link).withConfig({
  shouldForwardProp: (prop) => !["isOpen"].includes(prop),
})<PropsOpen>`
  display: flex;
  text-decoration: none;
  color: inherit;
  width: 100%;
  height: 100%;
  align-items: center;
  border-radius: 0;

  &:focus-visible {
    outline: 2px solid var(--brand-accent);
    outline-offset: -2px;
  }

  @media (max-width: ${breakpoints.tablet}) {
    flex-direction: column;
    justify-content: center;
    gap: 4px;
    padding: 4px 2px;
  }
`;
