"use client";

import { useParams } from "next/navigation";

import { FillFlow } from "@/components/fill/FillFlow";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageLoader } from "@/components/ui/Spinner";
import { usePublicForm } from "@/lib/hooks/public";

export default function PublicFormPage() {
  const { publicId } = useParams<{ publicId: string }>();
  const { data: form, isLoading, isError } = usePublicForm(publicId);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <PageLoader label="Loading form…" />
      </div>
    );
  }

  if (isError || !form) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <EmptyState
          icon="🔒"
          title="This form isn't available"
          description="The link may be wrong, or the form is no longer published."
        />
      </div>
    );
  }

  if (form.questions.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <EmptyState
          icon="📝"
          title="This form has no questions yet"
          description="Check back once the creator has added some questions."
        />
      </div>
    );
  }

  return <FillFlow form={form} />;
}
