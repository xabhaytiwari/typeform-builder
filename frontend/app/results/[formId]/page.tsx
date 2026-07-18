"use client";

import { useState } from "react";
import { useParams } from "next/navigation";

import { FormHeader } from "@/components/builder/FormHeader";
import { ShareModal } from "@/components/builder/ShareModal";
import { ResponseDetail } from "@/components/results/ResponseDetail";
import { ResponsesTable } from "@/components/results/ResponsesTable";
import { SummaryStats } from "@/components/results/SummaryStats";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { responsesCsvUrl } from "@/lib/api";
import { useForm, usePublishForm, useUnpublishForm } from "@/lib/hooks/forms";
import { useResponses, useStats } from "@/lib/hooks/results";

type ResultsTab = "responses" | "summary";

export default function ResultsPage() {
  const { formId } = useParams<{ formId: string }>();
  const { toast } = useToast();

  const { data: form, isLoading: formLoading, isError } = useForm(formId);
  const { data: responses, isLoading: responsesLoading } = useResponses(formId);
  const { data: stats, isLoading: statsLoading } = useStats(formId);
  const publishForm = usePublishForm(formId);
  const unpublishForm = useUnpublishForm(formId);

  const [tab, setTab] = useState<ResultsTab>("responses");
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
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-ink">Results</h1>
              <p className="mt-1 text-sm text-muted">
                {responses?.total ?? 0}{" "}
                {responses?.total === 1 ? "response" : "responses"} collected
              </p>
            </div>
            {(responses?.total ?? 0) > 0 && (
              <a href={responsesCsvUrl(formId)} download>
                <Button variant="secondary" size="sm">
                  ↓ Export CSV
                </Button>
              </a>
            )}
          </div>

          <div className="mb-6 inline-flex rounded-lg border border-line bg-panel p-0.5">
            <SubTab active={tab === "responses"} onClick={() => setTab("responses")}>
              Responses
            </SubTab>
            <SubTab active={tab === "summary"} onClick={() => setTab("summary")}>
              Summary
            </SubTab>
          </div>

          {tab === "responses" &&
            (responsesLoading ? (
              <PageLoader />
            ) : (
              <ResponsesTable
                form={form}
                items={responses?.items ?? []}
                onOpen={setOpenResponseId}
              />
            ))}

          {tab === "summary" &&
            (statsLoading || !stats ? (
              <PageLoader />
            ) : (
              <SummaryStats stats={stats} />
            ))}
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

function SubTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
        active ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}
