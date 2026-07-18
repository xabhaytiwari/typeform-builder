// Centralized React Query keys so cache invalidation stays consistent.
export const queryKeys = {
  forms: ["forms"] as const,
  form: (formId: string) => ["forms", formId] as const,
  responses: (formId: string) => ["forms", formId, "responses"] as const,
  response: (formId: string, responseId: string) =>
    ["forms", formId, "responses", responseId] as const,
  stats: (formId: string) => ["forms", formId, "stats"] as const,
  publicForm: (publicId: string) => ["public", publicId] as const,
};
