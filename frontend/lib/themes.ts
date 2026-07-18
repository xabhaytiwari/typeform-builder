// Form theme presets (bonus). A theme is a set of CSS-variable overrides
// applied to the respondent fill flow's container — the same design tokens the
// whole app uses, so every fill component themes automatically. "default"
// applies nothing and follows the viewer's light/dark preference.

export interface FormTheme {
  name: string;
  label: string;
  // Swatch colors for the settings picker.
  swatch: { bg: string; accent: string };
  // CSS variable overrides; empty for the default theme.
  vars: Record<string, string>;
}

export const FORM_THEMES: FormTheme[] = [
  {
    name: "default",
    label: "Default",
    swatch: { bg: "#ffffff", accent: "#235bff" },
    vars: {},
  },
  {
    name: "midnight",
    label: "Midnight",
    swatch: { bg: "#10142b", accent: "#8b9dff" },
    vars: {
      "--tf-bg": "#10142b",
      "--tf-surface": "#1a1f3d",
      "--tf-panel": "#161a34",
      "--tf-ink": "#e8eaf6",
      "--tf-ink-soft": "#c3c8e8",
      "--tf-muted": "#8d93b8",
      "--tf-line": "#2b3158",
      "--tf-accent": "#8b9dff",
      "--tf-accent-hover": "#a5b3ff",
      "--tf-accent-soft": "rgba(139, 157, 255, 0.16)",
      "--tf-on-ink": "#10142b",
    },
  },
  {
    name: "sunrise",
    label: "Sunrise",
    swatch: { bg: "#fff7ed", accent: "#ea580c" },
    vars: {
      "--tf-bg": "#fff7ed",
      "--tf-surface": "#ffffff",
      "--tf-panel": "#ffedd5",
      "--tf-ink": "#431407",
      "--tf-ink-soft": "#7c2d12",
      "--tf-muted": "#9a7b6b",
      "--tf-line": "#fed7aa",
      "--tf-accent": "#ea580c",
      "--tf-accent-hover": "#c2410c",
      "--tf-accent-soft": "rgba(234, 88, 12, 0.12)",
      "--tf-on-ink": "#fff7ed",
    },
  },
  {
    name: "forest",
    label: "Forest",
    swatch: { bg: "#0c1f17", accent: "#34d399" },
    vars: {
      "--tf-bg": "#0c1f17",
      "--tf-surface": "#152b20",
      "--tf-panel": "#11251b",
      "--tf-ink": "#d1fae5",
      "--tf-ink-soft": "#a7d9c3",
      "--tf-muted": "#6d9c85",
      "--tf-line": "#24493a",
      "--tf-accent": "#34d399",
      "--tf-accent-hover": "#5ce0ad",
      "--tf-accent-soft": "rgba(52, 211, 153, 0.15)",
      "--tf-on-ink": "#0c1f17",
    },
  },
];

export function themeVars(name: string | undefined): Record<string, string> {
  return FORM_THEMES.find((t) => t.name === name)?.vars ?? {};
}

export function isThemed(name: string | undefined): boolean {
  return Boolean(name) && name !== "default" && Object.keys(themeVars(name)).length > 0;
}
