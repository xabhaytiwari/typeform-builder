"use client";

// Presentational inputs for every question type, shared by the builder's live
// preview and the respondent fill flow. Each variant is controlled via
// `value` / `onChange`; `onEnter` lets the fill flow advance on Enter.

import { cn } from "@/lib/cn";
import type { AnswerValue, Question } from "@/lib/types";

interface FieldProps {
  question: Question;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
  onEnter?: () => void;
  autoFocus?: boolean;
}

const TEXT_INPUT =
  "w-full border-b-2 border-line bg-transparent pb-2 text-2xl text-ink " +
  "placeholder:text-muted/60 outline-none transition-colors focus:border-accent";

export function QuestionField(props: FieldProps) {
  switch (props.question.type) {
    case "short_text":
    case "email":
    case "number":
      return <TextField {...props} />;
    case "long_text":
      return <LongTextField {...props} />;
    case "multiple_choice":
      return <ChoiceField {...props} />;
    case "dropdown":
      return <DropdownField {...props} />;
    case "yes_no":
      return <YesNoField {...props} />;
    case "rating":
      return <RatingField {...props} />;
    default:
      return null;
  }
}

function TextField({ question, value, onChange, onEnter, autoFocus }: FieldProps) {
  const type =
    question.type === "email" ? "email" : question.type === "number" ? "number" : "text";
  const placeholder =
    question.type === "email"
      ? "name@example.com"
      : question.type === "number"
        ? "Type a number"
        : "Type your answer here…";
  return (
    <input
      type={type}
      autoFocus={autoFocus}
      value={value == null ? "" : String(value)}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          onEnter?.();
        }
      }}
      className={TEXT_INPUT}
    />
  );
}

function LongTextField({ value, onChange, onEnter, autoFocus }: FieldProps) {
  return (
    <textarea
      autoFocus={autoFocus}
      value={value == null ? "" : String(value)}
      placeholder="Type your answer here…"
      rows={3}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        // Shift+Enter for newline; Enter alone advances.
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          onEnter?.();
        }
      }}
      className={cn(TEXT_INPUT, "resize-none")}
    />
  );
}

function ChoiceField({ question, value, onChange, onEnter }: FieldProps) {
  const choices = question.options?.choices ?? [];
  const multiple = Boolean(question.options?.allow_multiple);
  const selected = new Set(
    Array.isArray(value) ? value : value != null ? [String(value)] : [],
  );

  const toggle = (choice: string) => {
    if (multiple) {
      const next = new Set(selected);
      next.has(choice) ? next.delete(choice) : next.add(choice);
      onChange([...next]);
    } else {
      onChange(choice);
      // Single-select auto-advances, matching Typeform.
      onEnter?.();
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {choices.map((choice, index) => {
        const isSelected = selected.has(choice);
        return (
          <button
            key={index}
            type="button"
            onClick={() => toggle(choice)}
            className={cn(
              "flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-lg transition-colors",
              isSelected
                ? "border-accent bg-accent-soft text-ink"
                : "border-line bg-surface text-ink-soft hover:border-accent/50",
            )}
          >
            <span
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-sm font-medium",
                isSelected
                  ? "border-accent bg-accent text-on-ink"
                  : "border-line text-muted",
              )}
            >
              {String.fromCharCode(65 + index)}
            </span>
            <span className="flex-1">{choice}</span>
            {isSelected && <span className="text-accent">✓</span>}
          </button>
        );
      })}
    </div>
  );
}

function DropdownField({ question, value, onChange, onEnter }: FieldProps) {
  const choices = question.options?.choices ?? [];
  return (
    <select
      value={value == null ? "" : String(value)}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && onEnter?.()}
      className="w-full rounded-xl border-2 border-line bg-surface px-4 py-3 text-lg text-ink outline-none focus:border-accent"
    >
      <option value="" disabled>
        Select an option…
      </option>
      {choices.map((choice, index) => (
        <option key={index} value={choice}>
          {choice}
        </option>
      ))}
    </select>
  );
}

function YesNoField({ value, onChange, onEnter }: FieldProps) {
  const options: Array<{ key: "yes" | "no"; label: string }> = [
    { key: "yes", label: "Yes" },
    { key: "no", label: "No" },
  ];
  return (
    <div className="flex gap-3">
      {options.map(({ key, label }) => {
        const isSelected = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => {
              onChange(key);
              onEnter?.();
            }}
            className={cn(
              "min-w-28 rounded-xl border-2 px-6 py-3 text-lg font-medium transition-colors",
              isSelected
                ? "border-accent bg-accent-soft text-ink"
                : "border-line bg-surface text-ink-soft hover:border-accent/50",
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function RatingField({ question, value, onChange }: FieldProps) {
  const steps = question.options?.steps ?? 5;
  const current = typeof value === "number" ? value : 0;
  return (
    <div className="flex gap-2">
      {Array.from({ length: steps }, (_, i) => i + 1).map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className={cn(
            "text-4xl transition-transform hover:scale-110",
            star <= current ? "text-accent" : "text-line",
          )}
          aria-label={`${star} of ${steps}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
