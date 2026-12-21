import type { DefaultTheme } from "styled-components";
import { themeTokens } from "./tokens";
import {
  DEFAULT_THEME_PALETTE,
  getThemePaletteMeta,
  type ThemePaletteId,
} from "./themePalettes";

export function getStyledTheme(
  dark: boolean,
  palette: ThemePaletteId = DEFAULT_THEME_PALETTE,
): DefaultTheme {
  const meta = getThemePaletteMeta(palette);
  const colors = dark ? meta.dark : meta.light;

  return {
    ...colors,
    tokens: themeTokens,
  };
}

export const lightTheme: DefaultTheme = getStyledTheme(
  false,
  DEFAULT_THEME_PALETTE,
);

export const darkTheme: DefaultTheme = getStyledTheme(
  true,
  DEFAULT_THEME_PALETTE,
);
