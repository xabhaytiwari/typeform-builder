// Metadata for every supported question type, used by the builder's type
// picker and to seed sensible defaults when a question is created.

import type { QuestionOptions, QuestionType, QuestionTypeMeta } from "./types";

export const QUESTION_TYPES: QuestionTypeMeta[] = [
  {
    type: "short_text",
    label: "Short text",
    description: "A short, single-line answer",
    icon: "abc",
    hasChoices: false,
  },
  {
    type: "long_text",
    label: "Long text",
    description: "A longer, multi-line answer",
    icon: "¶",
    hasChoices: false,
  },
  {
    type: "multiple_choice",
    label: "Multiple choice",
    description: "Pick one (or several) options",
    icon: "◉",
    hasChoices: true,
  },
  {
    type: "dropdown",
    label: "Dropdown",
    description: "Choose one from a list",
    icon: "▾",
    hasChoices: true,
  },
  {
    type: "email",
    label: "Email",
    description: "A valid email address",
    icon: "@",
    hasChoices: false,
  },
  {
    type: "number",
    label: "Number",
    description: "A numeric answer",
    icon: "#",
    hasChoices: false,
  },
  {
    type: "yes_no",
    label: "Yes / No",
    description: "A simple yes or no",
    icon: "⇄",
    hasChoices: false,
  },
  {
    type: "rating",
    label: "Rating",
    description: "A star rating",
    icon: "★",
    hasChoices: false,
  },
];

const BY_TYPE = new Map(QUESTION_TYPES.map((t) => [t.type, t]));

export function typeMeta(type: QuestionType): QuestionTypeMeta {
  return BY_TYPE.get(type) ?? QUESTION_TYPES[0];
}

// Default options applied when a question of a given type is first created.
export function defaultOptions(type: QuestionType): QuestionOptions | undefined {
  switch (type) {
    case "multiple_choice":
    case "dropdown":
      return { choices: ["Option 1", "Option 2", "Option 3"] };
    case "rating":
      return { steps: 5 };
    default:
      return undefined;
  }
}
