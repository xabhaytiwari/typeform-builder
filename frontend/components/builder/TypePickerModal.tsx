"use client";

import { Modal } from "@/components/ui/Modal";
import { QUESTION_TYPES } from "@/lib/questionTypes";
import type { QuestionType } from "@/lib/types";

interface TypePickerModalProps {
  open: boolean;
  onPick: (type: QuestionType) => void;
  onClose: () => void;
}

const COMING_SOON = [
  { label: "File upload", icon: "📎", description: "Collect file attachments" },
  { label: "Payment", icon: "💳", description: "Take payments in your form" },
];

export function TypePickerModal({ open, onPick, onClose }: TypePickerModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Add a question" className="max-w-lg">
      <div className="grid grid-cols-2 gap-2">
        {QUESTION_TYPES.map((meta) => (
          <button
            key={meta.type}
            type="button"
            onClick={() => onPick(meta.type)}
            className="flex items-start gap-3 rounded-xl border border-line p-3 text-left transition-colors hover:border-accent hover:bg-accent-soft"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-panel text-lg">
              {meta.icon}
            </span>
            <span>
              <span className="block text-sm font-medium text-ink">{meta.label}</span>
              <span className="block text-xs text-muted">{meta.description}</span>
            </span>
          </button>
        ))}

        {/* Placeholder question types (a listed "coming soon" area). */}
        {COMING_SOON.map((item) => (
          <div
            key={item.label}
            title="Coming soon"
            className="flex cursor-not-allowed items-start gap-3 rounded-xl border border-dashed border-line p-3 opacity-70"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-panel text-lg">
              {item.icon}
            </span>
            <span>
              <span className="flex items-center gap-1.5 text-sm font-medium text-muted">
                {item.label}
                <span className="rounded-full bg-panel px-1.5 text-[9px] uppercase tracking-wide text-muted">
                  Soon
                </span>
              </span>
              <span className="block text-xs text-muted">{item.description}</span>
            </span>
          </div>
        ))}
      </div>
    </Modal>
  );
}
