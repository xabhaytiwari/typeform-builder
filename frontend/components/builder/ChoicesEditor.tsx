"use client";

import { Input } from "@/components/ui/Input";
import type { QuestionOptions } from "@/lib/types";

interface ChoicesEditorProps {
  options: QuestionOptions;
  onChange: (options: QuestionOptions) => void;
}

export function ChoicesEditor({ options, onChange }: ChoicesEditorProps) {
  const choices = options.choices ?? [];

  const update = (next: string[]) => onChange({ ...options, choices: next });

  return (
    <div className="flex flex-col gap-2">
      {choices.map((choice, index) => (
        <div key={index} className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-line text-xs text-muted">
            {String.fromCharCode(65 + index)}
          </span>
          <Input
            value={choice}
            onChange={(e) => {
              const next = [...choices];
              next[index] = e.target.value;
              update(next);
            }}
            className="py-1.5"
            placeholder={`Option ${index + 1}`}
          />
          <button
            type="button"
            onClick={() => update(choices.filter((_, i) => i !== index))}
            disabled={choices.length <= 1}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-muted hover:text-danger disabled:opacity-40"
            aria-label="Remove option"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => update([...choices, `Option ${choices.length + 1}`])}
        className="mt-1 self-start text-sm font-medium text-accent hover:underline"
      >
        + Add option
      </button>
    </div>
  );
}
