"use client";

import type { FormStatus } from "@/lib/types";

const STATUS_STYLES: Record<FormStatus, string> = {
  draft: "bg-panel text-muted border-line",
  published: "bg-accent-soft text-accent border-transparent",
};

export function StatusBadge({ status }: { status: FormStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === "published" ? "bg-accent" : "bg-muted"
        }`}
      />
      {status}
    </span>
  );
}
