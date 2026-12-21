import { beforeEach, describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../helpers/renderWithProviders";
import ThemeCustomizer from "../../src/components/ThemeCustomizer";
import themeReducer, {
  setDarkMode,
  setThemePalette,
  THEME_MODE_STORAGE_KEY,
  THEME_PALETTE_STORAGE_KEY,
  toggleTheme,
} from "../../src/Store/reducers/theme";
import {
  DEFAULT_THEME_PALETTE,
  THEME_PALETTES,
  type ThemePaletteId,
} from "../../src/styles/themePalettes";
import { getStyledTheme } from "../../src/styles/theme";

describe("Personalização de Temas (ThemeCustomizer + themeSlice)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("themeSlice: alterna modo claro/escuro, aplica paletas válidas e persiste no localStorage", () => {
    let state = themeReducer(undefined, { type: "@@INIT" });
    expect(state).toEqual({ dark: false, palette: DEFAULT_THEME_PALETTE });

    state = themeReducer(state, setThemePalette("rose"));
    expect(state.palette).toBe("rose");
    expect(localStorage.getItem(THEME_PALETTE_STORAGE_KEY)).toBe("rose");

    state = themeReducer(state, setDarkMode(true));
    expect(state.dark).toBe(true);
    expect(localStorage.getItem(THEME_MODE_STORAGE_KEY)).toBe("dark");

    state = themeReducer(state, toggleTheme());
    expect(state.dark).toBe(false);
    expect(localStorage.getItem(THEME_MODE_STORAGE_KEY)).toBe("light");

    // Fallback seguro para paleta inválida
    state = themeReducer(
      state,
      setThemePalette("invalida" as unknown as ThemePaletteId),
    );
    expect(state.palette).toBe(DEFAULT_THEME_PALETTE);
  });

  it("getStyledTheme: retorna tokens e cores adaptadas para cada paleta em light e dark", () => {
    const roseLight = getStyledTheme(false, "rose");
    const roseDark = getStyledTheme(true, "rose");
    const emeraldLight = getStyledTheme(false, "emerald");

    expect(roseLight.loaderColor).not.toBe(emeraldLight.loaderColor);
    expect(roseDark.defaultBackgroundColor).not.toBe(
      roseLight.defaultBackgroundColor,
    );
    expect(roseLight.tokens.brand.primary).toBe("var(--brand-primary)");
  });

  it("ThemeCustomizer: abre popover, lista todas as paletas, seleciona Rosa Quartzo, alterna modo e fecha com Escape", async () => {
    const user = userEvent.setup();
    const { store } = renderWithProviders(<ThemeCustomizer />);

    const trigger = screen.getByRole("button", { name: /personalizar tema/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("dialog", { name: /personalizar tema/i }),
    ).toBeInTheDocument();

    // Todas as paletas curadas aparecem como opções de rádio
    for (const palette of THEME_PALETTES) {
      expect(
        screen.getByRole("radio", { name: new RegExp(palette.name, "i") }),
      ).toBeInTheDocument();
    }

    // Seleciona Rosa Quartzo
    const roseOption = screen.getByRole("radio", { name: /rosa quartzo/i });
    expect(roseOption).toHaveAttribute("aria-checked", "false");
    await user.click(roseOption);
    expect(store.getState().theme.palette).toBe("rose");
    expect(roseOption).toHaveAttribute("aria-checked", "true");

    // Alterna para Modo Escuro
    const darkOption = screen.getByRole("radio", { name: /^escuro$/i });
    await user.click(darkOption);
    expect(store.getState().theme.dark).toBe(true);
    expect(darkOption).toHaveAttribute("aria-checked", "true");

    // Fecha com Escape e devolve o foco ao botão gatilho
    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: /personalizar tema/i }),
    ).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });
});
