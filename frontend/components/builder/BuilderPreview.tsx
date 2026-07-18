"use client";

import { useEffect, useState } from "react";

import { QuestionField } from "@/components/fields/QuestionField";
import { EmptyState } from "@/components/ui/EmptyState";
import type { AnswerValue, Question } from "@/lib/types";

interface BuilderPreviewProps {
  question: Question | null;
  index: number;
}

// Center panel: renders the selected question exactly as a respondent will see
// it, using the same QuestionField component as the live fill flow. Input here
// is throwaway (local state), just so the creator can feel the interaction.
export function BuilderPreview({ question, index }: BuilderPreviewProps) {
  const [value, setValue] = useState<AnswerValue>(null);

  // Reset the preview answer whenever the selected question changes.
  useEffect(() => {
    setValue(null);
  }, [question?.id]);

  return (
    <div className="tf-scroll flex flex-1 items-center justify-center overflow-y-auto bg-surface p-6">
      <div className="w-full max-w-xl">
        {question ? (
          <div>
            <div className="mb-3 flex items-center gap-2 text-accent">
              <span className="text-sm font-medium">{index + 1}</span>
              <span className="text-sm">→</span>
            </div>
            <h1 className="text-2xl font-semibold text-ink">
              {question.title || (
                <span className="text-muted">Your question here</span>
              )}
              {question.required && <span className="ml-1 text-danger">*</span>}
            </h1>
            {question.description && (
              <p className="mt-2 text-base text-muted">{question.description}</p>
            )}
            <div className="mt-8">
              <QuestionField question={question} value={value} onChange={setValue} />
            </div>
          </div>
        ) : (
          <EmptyState
            icon="✎"
            title="Nothing selected"
            description="Add a question or pick one from the list to start editing."
          />
        )}
      </div>
    </div>
  );
}
