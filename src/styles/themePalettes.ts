export type ThemePaletteId =
  | "emerald"
  | "rose"
  | "violet"
  | "ocean"
  | "amber"
  | "teal";

export interface ThemePaletteMeta {
  id: ThemePaletteId;
  name: string;
  light: {
    textColor: string;
    defaultBackgroundColor: string;
    gray: string;
    lightGray: string;
    lighterGray: string;
    shiningGray: string;
    darkGray: string;
    loaderColor: string;
  };
  dark: {
    textColor: string;
    defaultBackgroundColor: string;
    gray: string;
    lightGray: string;
    lighterGray: string;
    shiningGray: string;
    darkGray: string;
    loaderColor: string;
  };
}

export const DEFAULT_THEME_PALETTE: ThemePaletteId = "emerald";

export const THEME_PALETTES: readonly ThemePaletteMeta[] = [
  {
    id: "emerald",
    name: "Esmeralda",
    light: {
      textColor: "#111827",
      defaultBackgroundColor: "#ffffff",
      gray: "#475569",
      lightGray: "#e2e8f0",
      lighterGray: "#f1f5f9",
      shiningGray: "#f8fafc",
      darkGray: "#1e293b",
      loaderColor: "#15803d",
    },
    dark: {
      textColor: "#f1f5f9",
      defaultBackgroundColor: "#161d24",
      gray: "#cbd5e1",
      lightGray: "#273340",
      lighterGray: "#1f2933",
      shiningGray: "#0f1419",
      darkGray: "#f1f5f9",
      loaderColor: "#22c55e",
    },
  },
  {
    id: "rose",
    name: "Rosa Quartzo",
    light: {
      textColor: "#1f1218",
      defaultBackgroundColor: "#ffffff",
      gray: "#5e4350",
      lightGray: "#f3dce5",
      lighterGray: "#faecf1",
      shiningGray: "#fdf7f9",
      darkGray: "#331b26",
      loaderColor: "#be185d",
    },
    dark: {
      textColor: "#fdf2f8",
      defaultBackgroundColor: "#1c151b",
      gray: "#d6bec9",
      lightGray: "#342632",
      lighterGray: "#271d25",
      shiningGray: "#140f13",
      darkGray: "#fdf2f8",
      loaderColor: "#f472b6",
    },
  },
  {
    id: "violet",
    name: "Lavanda",
    light: {
      textColor: "#171326",
      defaultBackgroundColor: "#ffffff",
      gray: "#4f4668",
      lightGray: "#e4def7",
      lighterGray: "#f1eefb",
      shiningGray: "#f8f7fd",
      darkGray: "#251d3d",
      loaderColor: "#6d28d9",
    },
    dark: {
      textColor: "#f5f3ff",
      defaultBackgroundColor: "#181624",
      gray: "#cbc4e0",
      lightGray: "#2d2942",
      lighterGray: "#221f33",
      shiningGray: "#11101a",
      darkGray: "#f5f3ff",
      loaderColor: "#a78bfa",
    },
  },
  {
    id: "ocean",
    name: "Oceano",
    light: {
      textColor: "#0f172a",
      defaultBackgroundColor: "#ffffff",
      gray: "#475569",
      lightGray: "#dbe8f5",
      lighterGray: "#eaf2fa",
      shiningGray: "#f4f8fc",
      darkGray: "#1e293b",
      loaderColor: "#1d4ed8",
    },
    dark: {
      textColor: "#f0f7ff",
      defaultBackgroundColor: "#121c2a",
      gray: "#c5d5e8",
      lightGray: "#23344b",
      lighterGray: "#1a2739",
      shiningGray: "#0c131d",
      darkGray: "#f0f7ff",
      loaderColor: "#60a5fa",
    },
  },
  {
    id: "amber",
    name: "Terracota",
    light: {
      textColor: "#1c140d",
      defaultBackgroundColor: "#ffffff",
      gray: "#5c4d3e",
      lightGray: "#ece1d3",
      lighterGray: "#f6efe6",
      shiningGray: "#fbf8f4",
      darkGray: "#2f2217",
      loaderColor: "#a14908",
    },
    dark: {
      textColor: "#fef8f0",
      defaultBackgroundColor: "#1f1914",
      gray: "#d6c7b8",
      lightGray: "#382d24",
      lighterGray: "#2a221b",
      shiningGray: "#16120e",
      darkGray: "#fef8f0",
      loaderColor: "#fbbf24",
    },
  },
  {
    id: "teal",
    name: "Turquesa",
    light: {
      textColor: "#0f1e1f",
      defaultBackgroundColor: "#ffffff",
      gray: "#445c5e",
      lightGray: "#d7ebe9",
      lighterGray: "#e9f5f4",
      shiningGray: "#f4fafa",
      darkGray: "#193033",
      loaderColor: "#0f766e",
    },
    dark: {
      textColor: "#f0fdfa",
      defaultBackgroundColor: "#121f21",
      gray: "#bdd6d4",
      lightGray: "#243b3f",
      lighterGray: "#1a2c2f",
      shiningGray: "#0c1516",
      darkGray: "#f0fdfa",
      loaderColor: "#2dd4bf",
    },
  },
] as const;

const VALID_PALETTE_IDS = new Set<string>(THEME_PALETTES.map((p) => p.id));

export function isValidThemePalette(value: unknown): value is ThemePaletteId {
  return typeof value === "string" && VALID_PALETTE_IDS.has(value);
}

export function getThemePaletteMeta(id: ThemePaletteId): ThemePaletteMeta {
  return (
    THEME_PALETTES.find((palette) => palette.id === id) ?? THEME_PALETTES[0]
  );
}
