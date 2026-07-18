"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import * as api from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { AnswerIn } from "@/lib/types";

export function usePublicForm(publicId: string) {
  return useQuery({
    queryKey: queryKeys.publicForm(publicId),
    queryFn: () => api.getPublicForm(publicId),
    enabled: Boolean(publicId),
    retry: false,
  });
}

export function useSubmitResponse(publicId: string) {
  return useMutation({
    mutationFn: (answers: AnswerIn[]) => api.submitResponse(publicId, answers),
  });
}
