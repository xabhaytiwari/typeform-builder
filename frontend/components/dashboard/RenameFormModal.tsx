"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";

interface RenameFormModalProps {
  open: boolean;
  initialTitle: string;
  loading?: boolean;
  onSubmit: (title: string) => void;
  onClose: () => void;
}

export function RenameFormModal({
  open,
  initialTitle,
  loading = false,
  onSubmit,
  onClose,
}: RenameFormModalProps) {
  const [title, setTitle] = useState(initialTitle);

  useEffect(() => {
    if (open) setTitle(initialTitle);
  }, [open, initialTitle]);

  const submit = () => {
    const trimmed = title.trim();
    if (trimmed) onSubmit(trimmed);
  };

  return (
    <Modal open={open} onClose={onClose} title="Rename form">
      <Input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        placeholder="Form name"
      />
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={submit} loading={loading} disabled={!title.trim()}>
          Save
        </Button>
      </div>
    </Modal>
  );
}
