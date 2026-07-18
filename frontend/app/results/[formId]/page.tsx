"use client";

import { useState } from "react";
import { useParams } from "next/navigation";

import { FormHeader } from "@/components/builder/FormHeader";
import { ShareModal } from "@/components/builder/ShareModal";
import { ResponseDetail } from "@/components/results/ResponseDetail";
import { ResponsesTable } from "@/components/results/ResponsesTable";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { useForm, usePublishForm, useUnpublishForm } from "@/lib/hooks/forms";
import { useResponses } from "@/lib/hooks/results";

export default function ResultsPage() {
  const { formId } = useParams<{ formId: string }>();
  const { toast } = useToast();

  const { data: form, isLoading: formLoading, isError } = useForm(formId);
  const { data: responses, isLoading: responsesLoading } = useResponses(formId);
  const publishForm = usePublishForm(formId);
  const unpublishForm = useUnpublishForm(formId);

  const [shareOpen, setShareOpen] = useState(false);
  const [openResponseId, setOpenResponseId] = useState<string | null>(null);

  if (formLoading) return <PageLoader label="Loading results…" />;

  if (isError || !form) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <EmptyState
          icon="⚠"
          title="Couldn't load this form"
          action={
            <Button variant="secondary" onClick={() => location.assign("/dashboard")}>
              Back to dashboard
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <FormHeader
        form={form}
        activeTab="results"
        onPublish={() =>
          publishForm.mutate(undefined, {
            onSuccess: () => {
              toast("Form published", "success");
              setShareOpen(true);
            },
            onError: () => toast("Add a question before publishing", "error"),
          })
        }
        onUnpublish={() =>
          unpublishForm.mutate(undefined, {
            onSuccess: () => toast("Form unpublished", "info"),
          })
        }
        onShare={() => setShareOpen(true)}
        publishing={publishForm.isPending}
      />

      <main className="tf-scroll flex-1 overflow-y-auto px-6 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-ink">Responses</h1>
              <p className="mt-1 text-sm text-muted">
                {responses?.total ?? 0}{" "}
                {responses?.total === 1 ? "response" : "responses"} collected
              </p>
            </div>
          </div>

          {responsesLoading ? (
            <PageLoader />
          ) : (
            <ResponsesTable
              form={form}
              items={responses?.items ?? []}
              onOpen={setOpenResponseId}
            />
          )}
        </div>
      </main>

      <ResponseDetail
        form={form}
        responseId={openResponseId}
        onClose={() => setOpenResponseId(null)}
      />

      <ShareModal
        open={shareOpen}
        publicId={form.public_id}
        onClose={() => setShareOpen(false)}
      />
    </div>
  );
}
