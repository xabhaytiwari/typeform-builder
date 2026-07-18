"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import * as api from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { FormSettings } from "@/lib/types";

// ---- Dashboard list --------------------------------------------------------

export function useForms() {
  return useQuery({ queryKey: queryKeys.forms, queryFn: api.listForms });
}

// ---- Single form (builder / results) --------------------------------------

export function useForm(formId: string) {
  return useQuery({
    queryKey: queryKeys.form(formId),
    queryFn: () => api.getForm(formId),
    enabled: Boolean(formId),
  });
}

// ---- Mutations -------------------------------------------------------------

export function useCreateForm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload?: { title?: string }) => api.createForm(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.forms }),
  });
}

export function useRenameForm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ formId, title }: { formId: string; title: string }) =>
      api.updateForm(formId, { title }),
    onSuccess: (form) => {
      qc.invalidateQueries({ queryKey: queryKeys.forms });
      qc.invalidateQueries({ queryKey: queryKeys.form(form.id) });
    },
  });
}

export function useDuplicateForm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (formId: string) => api.duplicateForm(formId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.forms }),
  });
}

export function useDeleteForm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (formId: string) => api.deleteForm(formId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.forms }),
  });
}

export function useUpdateFormSettings(formId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settings: FormSettings) => api.updateForm(formId, { settings }),
    onSuccess: (form) => qc.setQueryData(queryKeys.form(formId), form),
  });
}

export function usePublishForm(formId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.publishForm(formId),
    onSuccess: (form) => {
      qc.setQueryData(queryKeys.form(formId), form);
      qc.invalidateQueries({ queryKey: queryKeys.forms });
    },
  });
}

export function useUnpublishForm(formId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.unpublishForm(formId),
    onSuccess: (form) => {
      qc.setQueryData(queryKeys.form(formId), form);
      qc.invalidateQueries({ queryKey: queryKeys.forms });
    },
  });
}
