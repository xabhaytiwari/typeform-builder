"use client";

import { useQuery } from "@tanstack/react-query";

import * as api from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

export function useResponses(formId: string) {
  return useQuery({
    queryKey: queryKeys.responses(formId),
    queryFn: () => api.listResponses(formId),
    enabled: Boolean(formId),
  });
}

export function useResponse(formId: string, responseId: string | null) {
  return useQuery({
    queryKey: queryKeys.response(formId, responseId ?? ""),
    queryFn: () => api.getResponse(formId, responseId as string),
    enabled: Boolean(formId && responseId),
  });
}

export function useStats(formId: string) {
  return useQuery({
    queryKey: queryKeys.stats(formId),
    queryFn: () => api.getStats(formId),
    enabled: Boolean(formId),
  });
}
