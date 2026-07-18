"use client";

import { Spinner } from "@/components/ui/Spinner";

export type SaveState = "idle" | "saving" | "saved" | "error";

export function SaveStatus({ state }: { state: SaveState }) {
  if (state === "idle") return null;

  if (state === "saving") {
    return (
      <span className="flex items-center gap-1.5 text-xs text-muted">
        <Spinner className="h-3 w-3 border" /> Saving…
      </span>
    );
  }

  if (state === "error") {
    return <span className="text-xs text-danger">Couldn&apos;t save</span>;
  }

  return (
    <span className="flex items-center gap-1 text-xs text-muted">
      <span className="text-success">✓</span> Saved
    </span>
  );
}
