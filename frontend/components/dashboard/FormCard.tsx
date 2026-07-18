"use client";

import Link from "next/link";

import { Menu } from "@/components/ui/Menu";
import { StatusBadge } from "@/components/ui/Badge";
import { timeAgo } from "@/lib/format";
import type { FormSummary } from "@/lib/types";

interface FormCardProps {
  form: FormSummary;
  onRename: (form: FormSummary) => void;
  onDuplicate: (form: FormSummary) => void;
  onDelete: (form: FormSummary) => void;
}

export function FormCard({ form, onRename, onDuplicate, onDelete }: FormCardProps) {
  return (
    <div className="group relative flex flex-col rounded-2xl border border-line bg-surface p-5 transition-shadow hover:shadow-md">
      <div className="mb-3 flex items-start justify-between">
        <StatusBadge status={form.status} />
        <Menu
          trigger={
            <span className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-panel">
              •••
            </span>
          }
          items={[
            { label: "Rename", icon: "✎", onClick: () => onRename(form) },
            { label: "Duplicate", icon: "⧉", onClick: () => onDuplicate(form) },
            { label: "Delete", icon: "🗑", danger: true, onClick: () => onDelete(form) },
          ]}
        />
      </div>

      <Link href={`/builder/${form.id}`} className="flex-1">
        <h3 className="line-clamp-2 text-lg font-semibold text-ink group-hover:text-accent">
          {form.title}
        </h3>
        {form.description && (
          <p className="mt-1 line-clamp-2 text-sm text-muted">{form.description}</p>
        )}
      </Link>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
        <span>
          {form.question_count} {form.question_count === 1 ? "question" : "questions"}
          {" · "}
          {form.response_count} {form.response_count === 1 ? "response" : "responses"}
        </span>
        <Link
          href={`/results/${form.id}`}
          className="font-medium text-ink-soft hover:text-accent"
        >
          Results →
        </Link>
      </div>

      <p className="mt-2 text-[11px] text-muted">Edited {timeAgo(form.updated_at)}</p>
    </div>
  );
}
