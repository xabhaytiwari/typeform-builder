"use client";

import { Modal } from "@/components/ui/Modal";
import { PageLoader } from "@/components/ui/Spinner";
import { useResponse } from "@/lib/hooks/results";
import { formatAnswerValue, formatDateTime } from "@/lib/format";
import type { FormDetail } from "@/lib/types";

interface ResponseDetailProps {
  form: FormDetail;
  responseId: string | null;
  onClose: () => void;
}

export function ResponseDetail({ form, responseId, onClose }: ResponseDetailProps) {
  const { data: response, isLoading } = useResponse(form.id, responseId);

  const answersByQuestion = new Map(
    (response?.answers ?? []).map((a) => [a.question_id, a.value]),
  );

  return (
    <Modal
      open={Boolean(responseId)}
      onClose={onClose}
      title="Response"
      className="max-w-lg"
    >
      {isLoading || !response ? (
        <PageLoader />
      ) : (
        <div>
          <p className="mb-4 text-sm text-muted">
            Submitted {formatDateTime(response.submitted_at)}
          </p>
          <div className="tf-scroll max-h-[60vh] space-y-4 overflow-y-auto pr-1">
            {form.questions.map((question, index) => {
              const value = answersByQuestion.get(question.id) ?? null;
              return (
                <div key={question.id}>
                  <p className="text-xs font-medium text-muted">
                    {index + 1}. {question.title || "Untitled question"}
                  </p>
                  <p className="mt-1 text-ink">{formatAnswerValue(value)}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Modal>
  );
}
