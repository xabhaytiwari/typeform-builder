// Client-side answer validation. This deliberately mirrors the backend's
// app/services/validation.py so the respondent gets instant feedback that
// matches exactly what the server will accept. The server remains the source
// of truth and re-validates every submission.

import type { AnswerValue, Question } from "./types";

// Same pragmatic pattern used server-side.
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function isEmpty(value: AnswerValue): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

// Returns an error message, or null if the answer is valid.
export function validateAnswer(question: Question, value: AnswerValue): string | null {
  if (isEmpty(value)) {
    return question.required ? "This field is required" : null;
  }

  const opts = question.options ?? {};

  switch (question.type) {
    case "short_text":
    case "long_text":
      return null;

    case "email":
      return EMAIL_RE.test(String(value).trim())
        ? null
        : "Enter a valid email address";

    case "number": {
      const n = Number(String(value).trim());
      if (Number.isNaN(n)) return "Enter a valid number";
      if (opts.min != null && n < opts.min) return `Must be at least ${opts.min}`;
      if (opts.max != null && n > opts.max) return `Must be at most ${opts.max}`;
      return null;
    }

    case "rating": {
      const steps = opts.steps ?? 5;
      const n = Number(value);
      return Number.isInteger(n) && n >= 1 && n <= steps
        ? null
        : `Choose a rating between 1 and ${steps}`;
    }

    case "yes_no":
      return value === "yes" || value === "no" ? null : "Choose yes or no";

    case "multiple_choice":
    case "dropdown": {
      const choices = opts.choices ?? [];
      const selected = Array.isArray(value) ? value : [value];
      const allValid = selected.every((v) => choices.includes(String(v)));
      return allValid ? null : "Select a valid option";
    }

    default:
      return null;
  }
}
