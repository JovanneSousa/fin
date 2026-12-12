import type { DefaultTheme } from "styled-components";
import { themeTokens } from "./tokens";

export const lightTheme: DefaultTheme = {
  textColor: "#111827",
  defaultBackgroundColor: "#ffffff",
  gray: "#475569",
  lightGray: "#e2e8f0",
  lighterGray: "#f1f5f9",
  shiningGray: "#f8fafc",
  darkGray: "#1e293b",
  loaderColor: "#16a34a",
  tokens: themeTokens,
};

export const darkTheme: DefaultTheme = {
  textColor: "#f1f5f9",
  defaultBackgroundColor: "#161d24",
  gray: "#cbd5e1",
  lightGray: "#273340",
  lighterGray: "#1f2933",
  shiningGray: "#0f1419",
  darkGray: "#f1f5f9",
  loaderColor: "#22c55e",
  tokens: themeTokens,
};
