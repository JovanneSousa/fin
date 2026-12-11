import type { DefaultTheme } from "styled-components";
import { themeTokens } from "./tokens";

export const lightTheme: DefaultTheme = {
  textColor: "#000",
  defaultBackgroundColor: "#fff",
  gray: "#666666",
  lightGray: "#e6e6e6",
  lighterGray: "#f5f5f5",
  shiningGray: "#f9f9f9",
  darkGray: "#333333",
  tokens: themeTokens,
};

export const darkTheme: DefaultTheme = {
  textColor: "#eaeaea",
  defaultBackgroundColor: "#141414",
  gray: "#b3b3b3",
  lightGray: "#1F1F1F",
  lighterGray: "#1F1F1F",
  shiningGray: "#0A0A0A",
  darkGray: "#eaeaea",
  tokens: themeTokens,
};
