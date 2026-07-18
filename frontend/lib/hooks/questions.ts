"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import * as api from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { FormDetail, Question, QuestionType } from "@/lib/types";

// Helper: apply an updater to the cached form detail, if present.
function patchFormCache(
  qc: ReturnType<typeof useQueryClient>,
  formId: string,
  updater: (form: FormDetail) => FormDetail,
) {
  qc.setQueryData<FormDetail>(queryKeys.form(formId), (prev) =>
    prev ? updater(prev) : prev,
  );
}

export function useAddQuestion(formId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof api.addQuestion>[1]) =>
      api.addQuestion(formId, payload),
    onSuccess: (question) => {
      patchFormCache(qc, formId, (form) => ({
        ...form,
        questions: [...form.questions, question],
      }));
      qc.invalidateQueries({ queryKey: queryKeys.forms });
    },
  });
}

export function useUpdateQuestion(formId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      questionId,
      payload,
    }: {
      questionId: string;
      payload: Parameters<typeof api.updateQuestion>[1];
    }) => api.updateQuestion(questionId, payload),
    onSuccess: (question) => {
      patchFormCache(qc, formId, (form) => ({
        ...form,
        questions: form.questions.map((q) => (q.id === question.id ? question : q)),
      }));
    },
  });
}

export function useDeleteQuestion(formId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (questionId: string) => api.deleteQuestion(questionId),
    onSuccess: (_data, questionId) => {
      patchFormCache(qc, formId, (form) => ({
        ...form,
        questions: form.questions
          .filter((q) => q.id !== questionId)
          .map((q, index) => ({ ...q, position: index })),
      }));
      qc.invalidateQueries({ queryKey: queryKeys.forms });
    },
  });
}

export function useReorderQuestions(formId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (questionIds: string[]) => api.reorderQuestions(formId, questionIds),
    // Optimistically reorder so the drag feels instant; reconcile on success.
    onMutate: async (questionIds) => {
      await qc.cancelQueries({ queryKey: queryKeys.form(formId) });
      const previous = qc.getQueryData<FormDetail>(queryKeys.form(formId));
      patchFormCache(qc, formId, (form) => {
        const byId = new Map(form.questions.map((q) => [q.id, q]));
        const reordered = questionIds
          .map((id, index) => {
            const q = byId.get(id);
            return q ? ({ ...q, position: index } as Question) : null;
          })
          .filter((q): q is Question => q !== null);
        return { ...form, questions: reordered };
      });
      return { previous };
    },
    onError: (_err, _ids, context) => {
      if (context?.previous) {
        qc.setQueryData(queryKeys.form(formId), context.previous);
      }
    },
    onSuccess: (form) => qc.setQueryData(queryKeys.form(formId), form),
  });
}

export type { QuestionType };
