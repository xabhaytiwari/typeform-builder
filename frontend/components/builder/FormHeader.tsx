"use client";

import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { Menu } from "@/components/ui/Menu";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/cn";
import type { FormDetail } from "@/lib/types";
import { SaveStatus, type SaveState } from "./SaveStatus";

interface FormHeaderProps {
  form: FormDetail;
  activeTab: "create" | "results";
  saveState?: SaveState;
  title?: string;
  onTitleChange?: (value: string) => void;
  onPublish?: () => void;
  onUnpublish?: () => void;
  onShare?: () => void;
  onOpenSettings?: () => void;
  publishing?: boolean;
}

export function FormHeader({
  form,
  activeTab,
  saveState = "idle",
  title,
  onTitleChange,
  onPublish,
  onUnpublish,
  onShare,
  onOpenSettings,
  publishing = false,
}: FormHeaderProps) {
  const isPublished = form.status === "published";

  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-line bg-surface px-4">
      <Link
        href="/dashboard"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-panel"
        aria-label="Back to dashboard"
      >
        ←
      </Link>

      {onTitleChange ? (
        <input
          value={title ?? form.title}
          onChange={(e) => onTitleChange(e.target.value)}
          className="min-w-0 max-w-xs flex-1 rounded-md px-2 py-1 text-sm font-medium text-ink outline-none hover:bg-panel focus:bg-panel"
          aria-label="Form title"
        />
      ) : (
        <span className="max-w-xs flex-1 truncate px-2 text-sm font-medium text-ink">
          {form.title}
        </span>
      )}

      <nav className="flex items-center gap-1">
        <Tab href={`/builder/${form.id}`} active={activeTab === "create"}>
          Create
        </Tab>
        <button
          disabled
          title="Coming soon"
          className="cursor-not-allowed rounded-lg px-3 py-1.5 text-sm font-medium text-muted/60"
        >
          Logic
        </button>
        <Tab href={`/results/${form.id}`} active={activeTab === "results"}>
          Results
        </Tab>
      </nav>

      <div className="ml-auto flex items-center gap-3">
        <SaveStatus state={saveState} />

        <ThemeToggle />

        {onOpenSettings && (
          <button
            onClick={onOpenSettings}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-panel"
            aria-label="Form settings"
            title="Form settings"
          >
            ⚙
          </button>
        )}

        {isPublished && onShare && (
          <Button variant="secondary" size="sm" onClick={onShare}>
            Share
          </Button>
        )}

        {isPublished ? (
          <Menu
            align="right"
            trigger={
              <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent-soft px-3 text-sm font-medium text-accent">
                Published ▾
              </span>
            }
            items={[
              { label: "Share link", icon: "↗", onClick: () => onShare?.() },
              { label: "Unpublish", icon: "◌", onClick: () => onUnpublish?.() },
            ]}
          />
        ) : (
          <Button size="sm" onClick={onPublish} loading={publishing}>
            Publish
          </Button>
        )}
      </div>
    </header>
  );
}

function Tab({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
        active ? "bg-panel text-ink" : "text-muted hover:bg-panel hover:text-ink",
      )}
    >
      {children}
    </Link>
  );
}
