"use client";

import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/cn";

// The dashboard's left rail. Most items are placeholders (a listed
// "mocked / placeholder" area); only "My forms" is wired up.
const NAV = [
  { label: "My forms", icon: "▤", active: true },
  { label: "Templates", icon: "▦", active: false },
  { label: "Integrations", icon: "⚡", active: false },
  { label: "Team", icon: "◍", active: false },
];

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-panel px-4 py-6 md:flex">
      <div className="mb-8 flex items-center gap-2 px-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-sm font-bold text-on-ink">
          T
        </span>
        <span className="font-semibold text-ink">Typeform</span>
        <ThemeToggle className="ml-auto" />
      </div>

      <nav className="flex flex-col gap-1">
        {NAV.map((item) => (
          <button
            key={item.label}
            disabled={!item.active}
            title={item.active ? undefined : "Coming soon"}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              item.active
                ? "bg-surface font-medium text-ink shadow-sm"
                : "text-muted hover:bg-surface/60 disabled:cursor-not-allowed",
            )}
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mt-auto rounded-xl border border-line bg-surface p-3 text-xs text-muted">
        Signed in as{" "}
        <span className="font-medium text-ink-soft">Default creator</span>
      </div>
    </aside>
  );
}
