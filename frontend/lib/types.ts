// Shared domain types. These mirror the backend Pydantic DTOs (app/schemas)
// one-to-one so the API client is fully typed end to end.

export type FormStatus = "draft" | "published";

export type QuestionType =
  | "short_text"
  | "long_text"
  | "multiple_choice"
  | "dropdown"
  | "email"
  | "number"
  | "yes_no"
  | "rating";

export interface QuestionOptions {
  choices?: string[] | null;
  allow_multiple?: boolean | null;
  min?: number | null;
  max?: number | null;
  steps?: number | null;
}

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description: string | null;
  required: boolean;
  position: number;
  options: QuestionOptions | null;
}

export interface FormSettings {
  theme: string;
  thank_you_message: string;
}

export interface FormSummary {
  id: string;
  title: string;
  description: string | null;
  status: FormStatus;
  public_id: string | null;
  question_count: number;
  response_count: number;
  created_at: string;
  updated_at: string;
}

export interface FormDetail {
  id: string;
  title: string;
  description: string | null;
  status: FormStatus;
  public_id: string | null;
  settings: FormSettings;
  questions: Question[];
  created_at: string;
  updated_at: string;
}

// A respondent's answer value, in its native form.
export type AnswerValue = string | number | string[] | null;

export interface AnswerIn {
  question_id: string;
  value: AnswerValue;
}

export interface AnswerOut {
  question_id: string;
  value: AnswerValue;
}

export interface ResponseOut {
  id: string;
  submitted_at: string;
  answers: AnswerOut[];
}

export interface ResponseListItem {
  id: string;
  submitted_at: string;
  answer_count: number;
}

export interface ResponseList {
  total: number;
  items: ResponseListItem[];
}

export interface ChoiceCount {
  label: string;
  count: number;
}

export interface QuestionStats {
  question_id: string;
  type: QuestionType;
  title: string;
  answered_count: number;
  choices: ChoiceCount[] | null;
  average: number | null;
  minimum: number | null;
  maximum: number | null;
  recent_texts: string[] | null;
}

export interface FormStats {
  form_id: string;
  response_count: number;
  questions: QuestionStats[];
}

// Metadata describing each question type for the builder's type picker.
export interface QuestionTypeMeta {
  type: QuestionType;
  label: string;
  description: string;
  icon: string;
  hasChoices: boolean;
}
