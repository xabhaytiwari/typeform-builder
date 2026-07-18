"use client";

import { Button } from "@/components/ui/Button";
import { QuestionField } from "@/components/fields/QuestionField";
import type { AnswerValue, Question } from "@/lib/types";

interface QuestionScreenProps {
  question: Question;
  index: number;
  total: number;
  value: AnswerValue;
  error: string | null;
  isLast: boolean;
  onChange: (value: AnswerValue) => void;
  onNext: () => void;
  submitting?: boolean;
}

export function QuestionScreen({
  question,
  index,
  total,
  value,
  error,
  isLast,
  onChange,
  onNext,
  submitting = false,
}: QuestionScreenProps) {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-16">
      <div className="mb-3 flex items-center gap-2 text-accent">
        <span className="text-sm font-medium">{index + 1}</span>
        <span className="text-sm" aria-hidden>
          →
        </span>
        <span className="text-xs text-muted">of {total}</span>
      </div>

      <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
        {question.title || "Untitled question"}
        {question.required && (
          <span className="ml-1 text-danger" aria-label="required">
            *
          </span>
        )}
      </h1>
      {question.description && (
        <p className="mt-2 text-base text-muted">{question.description}</p>
      )}

      <div className="mt-8">
        <QuestionField
          question={question}
          value={value}
          onChange={onChange}
          onEnter={onNext}
          autoFocus
        />
      </div>

      {error && (
        <p className="mt-3 flex items-center gap-1.5 text-sm text-danger">
          <span aria-hidden>⚠</span> {error}
        </p>
      )}

      <div className="mt-8 flex items-center gap-4">
        <Button size="lg" onClick={onNext} loading={submitting}>
          {isLast ? "Submit" : "OK"} {!isLast && <span aria-hidden>✓</span>}
        </Button>
        <span className="text-sm text-muted">
          press <Kbd>Enter</Kbd> ↵
        </span>
      </div>
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-line bg-panel px-1.5 py-0.5 font-sans text-[11px] text-ink-soft">
      {children}
    </kbd>
  );
}
