// Typed API client. One function per backend endpoint, all going through a
// single `request` helper that centralizes base-URL handling and error parsing.

import type {
  AnswerIn,
  FormDetail,
  FormSettings,
  FormStats,
  FormSummary,
  Question,
  QuestionOptions,
  QuestionType,
  ResponseList,
  ResponseOut,
} from "./types";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:8000";
const API = `${BASE_URL}/api/v1`;

// Thrown for any non-2xx response. Carries the HTTP status and, for validation
// failures (422), the per-question `errors` map from the backend.
export class ApiError extends Error {
  status: number;
  errors: Record<string, string>;

  constructor(status: number, message: string, errors: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiError(0, "Could not reach the server. Is the backend running?");
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      (typeof body?.detail === "string" && body.detail) ||
      `Request failed (${res.status})`;
    throw new ApiError(res.status, message, body?.errors ?? {});
  }
  return body as T;
}

// ---- Forms (creator) -------------------------------------------------------

export const listForms = () => request<FormSummary[]>("/forms");

export const getForm = (formId: string) => request<FormDetail>(`/forms/${formId}`);

export const createForm = (payload: { title?: string; description?: string } = {}) =>
  request<FormDetail>("/forms", { method: "POST", body: JSON.stringify(payload) });

export const updateForm = (
  formId: string,
  payload: { title?: string; description?: string; settings?: FormSettings },
) =>
  request<FormDetail>(`/forms/${formId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const deleteForm = (formId: string) =>
  request<void>(`/forms/${formId}`, { method: "DELETE" });

export const duplicateForm = (formId: string) =>
  request<FormDetail>(`/forms/${formId}/duplicate`, { method: "POST" });

export const publishForm = (formId: string) =>
  request<FormDetail>(`/forms/${formId}/publish`, { method: "POST" });

export const unpublishForm = (formId: string) =>
  request<FormDetail>(`/forms/${formId}/unpublish`, { method: "POST" });

// ---- Questions -------------------------------------------------------------

export const addQuestion = (
  formId: string,
  payload: {
    type: QuestionType;
    title?: string;
    description?: string;
    required?: boolean;
    options?: QuestionOptions;
  },
) =>
  request<Question>(`/forms/${formId}/questions`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateQuestion = (
  questionId: string,
  payload: {
    type?: QuestionType;
    title?: string;
    description?: string;
    required?: boolean;
    options?: QuestionOptions;
  },
) =>
  request<Question>(`/questions/${questionId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const deleteQuestion = (questionId: string) =>
  request<void>(`/questions/${questionId}`, { method: "DELETE" });

export const reorderQuestions = (formId: string, questionIds: string[]) =>
  request<FormDetail>(`/forms/${formId}/questions/order`, {
    method: "PUT",
    body: JSON.stringify({ question_ids: questionIds }),
  });

// ---- Public (respondent) ---------------------------------------------------

export const getPublicForm = (publicId: string) =>
  request<FormDetail>(`/public/forms/${publicId}`);

export const submitResponse = (publicId: string, answers: AnswerIn[]) =>
  request<{ id: string }>(`/public/forms/${publicId}/responses`, {
    method: "POST",
    body: JSON.stringify({ answers }),
  });

// ---- Results ---------------------------------------------------------------

export const listResponses = (formId: string, limit = 50, offset = 0) =>
  request<ResponseList>(`/forms/${formId}/responses?limit=${limit}&offset=${offset}`);

export const getResponse = (formId: string, responseId: string) =>
  request<ResponseOut>(`/forms/${formId}/responses/${responseId}`);

export const getStats = (formId: string) =>
  request<FormStats>(`/forms/${formId}/stats`);

// Full URL for the CSV export endpoint (used directly as a download link).
export const responsesCsvUrl = (formId: string) =>
  `${API}/forms/${formId}/responses.csv`;
