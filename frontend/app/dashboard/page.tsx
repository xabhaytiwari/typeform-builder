"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Sidebar } from "@/components/layout/Sidebar";
import { FormCard } from "@/components/dashboard/FormCard";
import { RenameFormModal } from "@/components/dashboard/RenameFormModal";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import {
  useCreateForm,
  useDeleteForm,
  useDuplicateForm,
  useForms,
  useRenameForm,
} from "@/lib/hooks/forms";
import type { FormSummary } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { data: forms, isLoading, isError, refetch } = useForms();

  const createForm = useCreateForm();
  const renameForm = useRenameForm();
  const duplicateForm = useDuplicateForm();
  const deleteForm = useDeleteForm();

  const [renaming, setRenaming] = useState<FormSummary | null>(null);
  const [deleting, setDeleting] = useState<FormSummary | null>(null);

  const handleCreate = () => {
    createForm.mutate(
      { title: "Untitled form" },
      {
        onSuccess: (form) => router.push(`/builder/${form.id}`),
        onError: () => toast("Could not create form", "error"),
      },
    );
  };

  const handleRename = (title: string) => {
    if (!renaming) return;
    renameForm.mutate(
      { formId: renaming.id, title },
      {
        onSuccess: () => {
          toast("Form renamed", "success");
          setRenaming(null);
        },
        onError: () => toast("Could not rename form", "error"),
      },
    );
  };

  const handleDuplicate = (form: FormSummary) => {
    duplicateForm.mutate(form.id, {
      onSuccess: () => toast("Form duplicated", "success"),
      onError: () => toast("Could not duplicate form", "error"),
    });
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteForm.mutate(deleting.id, {
      onSuccess: () => {
        toast("Form deleted", "success");
        setDeleting(null);
      },
      onError: () => toast("Could not delete form", "error"),
    });
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="tf-scroll flex-1 overflow-y-auto px-6 py-8 md:px-10">
        <div className="mx-auto max-w-5xl">
          <header className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-ink">My forms</h1>
              <p className="mt-1 text-sm text-muted">
                Build, publish, and collect responses.
              </p>
            </div>
            <Button size="lg" onClick={handleCreate} loading={createForm.isPending}>
              <span className="text-lg leading-none">+</span> Create form
            </Button>
          </header>

          {isLoading && <PageLoader label="Loading your forms…" />}

          {isError && (
            <EmptyState
              icon="⚠"
              title="Couldn't load your forms"
              description="Make sure the backend is running, then try again."
              action={
                <Button variant="secondary" onClick={() => refetch()}>
                  Retry
                </Button>
              }
            />
          )}

          {forms && forms.length === 0 && (
            <EmptyState
              icon="✦"
              title="No forms yet"
              description="Create your first form and start collecting responses."
              action={<Button onClick={handleCreate}>Create form</Button>}
            />
          )}

          {forms && forms.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {forms.map((form) => (
                <FormCard
                  key={form.id}
                  form={form}
                  onRename={setRenaming}
                  onDuplicate={handleDuplicate}
                  onDelete={setDeleting}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <RenameFormModal
        open={Boolean(renaming)}
        initialTitle={renaming?.title ?? ""}
        loading={renameForm.isPending}
        onSubmit={handleRename}
        onClose={() => setRenaming(null)}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete form?"
        message={`"${deleting?.title}" and all of its responses will be permanently deleted. This cannot be undone.`}
        confirmLabel="Delete"
        danger
        loading={deleteForm.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
