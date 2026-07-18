"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import { getTheme, setTheme, type Theme } from "@/lib/theme";

// Sun/moon toggle. Reads the theme after mount (the init script has already
// stamped <html>), so SSR markup stays theme-agnostic.
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setThemeState] = useState<Theme | null>(null);

  useEffect(() => {
    setThemeState(getTheme());
  }, []);

  const toggle = () => {
    const next: Theme = getTheme() === "dark" ? "light" : "dark";
    setTheme(next);
    setThemeState(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-panel hover:text-ink tf-focus-ring",
        className,
      )}
    >
      {/* Render both glyphs only after mount to avoid a hydration mismatch. */}
      {theme === null ? "◐" : theme === "dark" ? "☀" : "☾"}
    </button>
  );
}
