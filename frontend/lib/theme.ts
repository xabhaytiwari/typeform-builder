// Theme handling. The active theme lives on <html data-theme="..."> so CSS
// variables switch instantly; the choice persists in localStorage and falls
// back to the OS preference.

export type Theme = "light" | "dark";

const STORAGE_KEY = "tf-theme";

// Runs before paint (inlined in the root layout) so the first frame already has
// the right theme — no light-mode flash for dark-mode users.
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}})();`;

export function getTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function setTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage may be unavailable (private mode); the choice just won't persist.
  }
}
