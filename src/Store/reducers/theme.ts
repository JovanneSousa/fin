import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  DEFAULT_THEME_PALETTE,
  isValidThemePalette,
  type ThemePaletteId,
} from "../../styles/themePalettes";

export const THEME_MODE_STORAGE_KEY = "theme";
export const THEME_PALETTE_STORAGE_KEY = "themePalette";

function readStoredDark(): boolean {
  try {
    return localStorage.getItem(THEME_MODE_STORAGE_KEY) === "dark";
  } catch {
    return false;
  }
}

function readStoredPalette(): ThemePaletteId {
  try {
    const stored = localStorage.getItem(THEME_PALETTE_STORAGE_KEY);
    return isValidThemePalette(stored) ? stored : DEFAULT_THEME_PALETTE;
  } catch {
    return DEFAULT_THEME_PALETTE;
  }
}

function persistStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Aplica o tema em memória mesmo quando localStorage está indisponível.
  }
}

export interface ThemeState {
  dark: boolean;
  palette: ThemePaletteId;
}

const initialState: ThemeState = {
  dark: readStoredDark(),
  palette: readStoredPalette(),
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    toggleTheme(state) {
      state.dark = !state.dark;
      persistStorage(THEME_MODE_STORAGE_KEY, state.dark ? "dark" : "light");
    },
    setDarkMode(state, action: PayloadAction<boolean>) {
      state.dark = action.payload;
      persistStorage(THEME_MODE_STORAGE_KEY, state.dark ? "dark" : "light");
    },
    setThemePalette(state, action: PayloadAction<ThemePaletteId>) {
      const nextPalette = isValidThemePalette(action.payload)
        ? action.payload
        : DEFAULT_THEME_PALETTE;
      state.palette = nextPalette;
      persistStorage(THEME_PALETTE_STORAGE_KEY, nextPalette);
    },
  },
});

export const { toggleTheme, setDarkMode, setThemePalette } = themeSlice.actions;
export default themeSlice.reducer;
