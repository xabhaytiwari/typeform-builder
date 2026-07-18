"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { BuilderPreview } from "@/components/builder/BuilderPreview";
import { FormHeader } from "@/components/builder/FormHeader";
import { QuestionEditor } from "@/components/builder/QuestionEditor";
import { QuestionListPanel } from "@/components/builder/QuestionListPanel";
import { SettingsModal } from "@/components/builder/SettingsModal";
import { ShareModal } from "@/components/builder/ShareModal";
import { TypePickerModal } from "@/components/builder/TypePickerModal";
import type { SaveState } from "@/components/builder/SaveStatus";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useForm, usePublishForm, useRenameForm, useUnpublishForm } from "@/lib/hooks/forms";
import {
  useAddQuestion,
  useDeleteQuestion,
  useReorderQuestions,
  useUpdateQuestion,
} from "@/lib/hooks/questions";
import { useDebouncedCallback } from "@/lib/hooks/useDebouncedCallback";
import { defaultOptions } from "@/lib/questionTypes";
import { queryKeys } from "@/lib/queryKeys";
import type { FormDetail, Question, QuestionType } from "@/lib/types";
import { ApiError } from "@/lib/api";

export default function BuilderPage() {
  const { formId } = useParams<{ formId: string }>();
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: form, isLoading, isError } = useForm(formId);

  const renameForm = useRenameForm();
  const publishForm = usePublishForm(formId);
  const unpublishForm = useUnpublishForm(formId);
  const addQuestion = useAddQuestion(formId);
  const updateQuestion = useUpdateQuestion(formId);
  const deleteQuestion = useDeleteQuestion(formId);
  const reorderQuestions = useReorderQuestions(formId);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [deletingQuestion, setDeletingQuestion] = useState<Question | null>(null);

  const questions = form?.questions ?? [];
  const selected = questions.find((q) => q.id === selectedId) ?? null;
  const selectedIndex = questions.findIndex((q) => q.id === selectedId);

  // Sync local title from the loaded form.
  useEffect(() => {
    if (form) setTitle(form.title);
  }, [form?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Select the first question once the form loads.
  useEffect(() => {
    if (!selectedId && questions.length > 0) setSelectedId(questions[0].id);
  }, [questions, selectedId]);

  // ---- Autosave: form title ------------------------------------------------

  const { debounced: saveTitle } = useDebouncedCallback((next: string) => {
    renameForm.mutate(
      { formId, title: next },
      {
        onSuccess: () => setSaveState("saved"),
        onError: () => setSaveState("error"),
      },
    );
  }, 700);

  const handleTitleChange = (next: string) => {
    setTitle(next);
    qc.setQueryData<FormDetail>(queryKeys.form(formId), (prev) =>
      prev ? { ...prev, title: next } : prev,
    );
    setSaveState("saving");
    saveTitle(next);
  };

  // ---- Autosave: question edits -------------------------------------------

  const { debounced: saveQuestion } = useDebouncedCallback(
    (questionId: string, payload: Partial<Question>) => {
      updateQuestion.mutate(
        {
          questionId,
          payload: {
            type: payload.type,
            title: payload.title,
            description: payload.description ?? undefined,
            required: payload.required,
            options: payload.options ?? undefined,
          },
        },
        {
          onSuccess: () => setSaveState("saved"),
          onError: () => setSaveState("error"),
        },
      );
    },
    600,
  );

  const handleQuestionChange = useCallback(
    (patch: Partial<Question>) => {
      if (!selected) return;
      const updated = { ...selected, ...patch };
      // Optimistically update the cache so the preview and list react instantly.
      qc.setQueryData<FormDetail>(queryKeys.form(formId), (prev) =>
        prev
          ? {
              ...prev,
              questions: prev.questions.map((q) =>
                q.id === updated.id ? updated : q,
              ),
            }
          : prev,
      );
      setSaveState("saving");
      saveQuestion(updated.id, updated);
    },
    [selected, qc, formId, saveQuestion],
  );

  // ---- Add / delete --------------------------------------------------------

  const handleAddType = (type: QuestionType) => {
    setPickerOpen(false);
    addQuestion.mutate(
      { type, title: "", options: defaultOptions(type) },
      {
        onSuccess: (question) => {
          setSelectedId(question.id);
          setSaveState("saved");
        },
        onError: () => toast("Could not add question", "error"),
      },
    );
  };

  const handleDeleteQuestion = () => {
    if (!deletingQuestion) return;
    const id = deletingQuestion.id;
    deleteQuestion.mutate(id, {
      onSuccess: () => {
        toast("Question deleted", "success");
        if (selectedId === id) {
          const remaining = questions.filter((q) => q.id !== id);
          setSelectedId(remaining[0]?.id ?? null);
        }
        setDeletingQuestion(null);
      },
      onError: () => toast("Could not delete question", "error"),
    });
  };

  // ---- Publish -------------------------------------------------------------

  const handlePublish = () => {
    publishForm.mutate(undefined, {
      onSuccess: () => {
        toast("Form published", "success");
        setShareOpen(true);
      },
      onError: (err) => {
        const message =
          err instanceof ApiError && err.status === 409
            ? "Add at least one question before publishing"
            : "Could not publish form";
        toast(message, "error");
      },
    });
  };

  const handleUnpublish = () => {
    unpublishForm.mutate(undefined, {
      onSuccess: () => toast("Form unpublished", "info"),
      onError: () => toast("Could not unpublish form", "error"),
    });
  };

  // ---- Render --------------------------------------------------------------

  if (isLoading) {
    return <PageLoader label="Loading builder…" />;
  }

  if (isError || !form) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <EmptyState
          icon="⚠"
          title="Couldn't load this form"
          description="It may have been deleted, or the backend isn't running."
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
    <div className="flex h-screen flex-col">
      <FormHeader
        form={form}
        activeTab="create"
        saveState={saveState}
        title={title}
        onTitleChange={handleTitleChange}
        onPublish={handlePublish}
        onUnpublish={handleUnpublish}
        onShare={() => setShareOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        publishing={publishForm.isPending}
      />

      <div className="flex min-h-0 flex-1">
        <QuestionListPanel
          questions={questions}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onAdd={() => setPickerOpen(true)}
          onReorder={(ids) =>
            reorderQuestions.mutate(ids, {
              onError: () => toast("Could not reorder questions", "error"),
            })
          }
        />

        <BuilderPreview question={selected} index={Math.max(selectedIndex, 0)} />

        {selected ? (
          <QuestionEditor
            key={selected.id}
            question={selected}
            onChange={handleQuestionChange}
            onDelete={() => setDeletingQuestion(selected)}
          />
        ) : (
          <div className="flex w-80 shrink-0 items-center justify-center border-l border-line bg-surface p-6 text-center text-sm text-muted">
            Add a question to get started.
          </div>
        )}
      </div>

      <TypePickerModal
        open={pickerOpen}
        onPick={handleAddType}
        onClose={() => setPickerOpen(false)}
      />

      <ShareModal
        open={shareOpen}
        publicId={form.public_id}
        onClose={() => setShareOpen(false)}
      />

      <SettingsModal
        form={form}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deletingQuestion)}
        title="Delete question?"
        message="This question will be removed from the form."
        confirmLabel="Delete"
        danger
        loading={deleteQuestion.isPending}
        onConfirm={handleDeleteQuestion}
        onCancel={() => setDeletingQuestion(null)}
      />
    </div>
  );
}
