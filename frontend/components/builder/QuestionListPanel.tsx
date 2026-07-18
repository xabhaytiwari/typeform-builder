"use client";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { typeMeta } from "@/lib/questionTypes";
import type { Question } from "@/lib/types";

interface QuestionListPanelProps {
  questions: Question[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
}

export function QuestionListPanel({
  questions,
  selectedId,
  onSelect,
  onAdd,
}: QuestionListPanelProps) {
  return (
    <div className="flex w-72 shrink-0 flex-col border-r border-line bg-panel">
      <div className="flex items-center justify-between px-4 py-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">
          Questions
        </h2>
        <span className="text-xs text-muted">{questions.length}</span>
      </div>

      <div className="tf-scroll flex-1 overflow-y-auto px-3">
        {questions.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-muted">
            No questions yet. Add your first one below.
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {questions.map((question, index) => (
              <QuestionListItem
                key={question.id}
                question={question}
                index={index}
                selected={question.id === selectedId}
                onSelect={() => onSelect(question.id)}
              />
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-line p-3">
        <Button variant="secondary" className="w-full" onClick={onAdd}>
          <span className="text-base leading-none">+</span> Add question
        </Button>
      </div>
    </div>
  );
}

export function QuestionListItem({
  question,
  index,
  selected,
  onSelect,
  dragHandleProps,
  dragging,
}: {
  question: Question;
  index: number;
  selected: boolean;
  onSelect: () => void;
  dragHandleProps?: React.HTMLAttributes<HTMLElement>;
  dragging?: boolean;
}) {
  const meta = typeMeta(question.type);
  return (
    <li
      onClick={onSelect}
      className={cn(
        "group flex cursor-pointer items-center gap-2.5 rounded-lg border bg-white px-2.5 py-2 transition-colors",
        selected ? "border-accent ring-1 ring-accent" : "border-line hover:border-muted",
        dragging && "opacity-60 shadow-lg",
      )}
    >
      <span
        {...dragHandleProps}
        className="cursor-grab text-muted opacity-0 transition-opacity group-hover:opacity-100 active:cursor-grabbing"
        aria-label="Drag to reorder"
      >
        ⠿
      </span>
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-panel text-xs text-ink-soft">
        {index + 1}
      </span>
      <span className="shrink-0 text-sm" title={meta.label}>
        {meta.icon}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm text-ink">
        {question.title || <span className="text-muted">Untitled question</span>}
      </span>
      {question.required && <span className="text-danger">*</span>}
    </li>
  );
}
