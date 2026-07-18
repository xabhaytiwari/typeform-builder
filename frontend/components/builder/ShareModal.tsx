"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

interface ShareModalProps {
  open: boolean;
  publicId: string | null;
  onClose: () => void;
}

export function ShareModal({ open, publicId, onClose }: ShareModalProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const url =
    publicId && typeof window !== "undefined"
      ? `${window.location.origin}/f/${publicId}`
      : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast("Link copied to clipboard", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Could not copy link", "error");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Share your form">
      <p className="text-sm text-ink-soft">
        Anyone with this link can fill out your form — no account needed.
      </p>
      <div className="mt-4 flex items-center gap-2 rounded-lg border border-line bg-panel p-2">
        <input
          readOnly
          value={url}
          className="flex-1 bg-transparent px-2 text-sm text-ink-soft outline-none"
        />
        <Button size="sm" onClick={copy}>
          {copied ? "Copied!" : "Copy"}
        </Button>
      </div>
      <div className="mt-4 flex justify-between">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-accent hover:underline"
        >
          Open form ↗
        </a>
        <Button variant="secondary" onClick={onClose}>
          Done
        </Button>
      </div>
    </Modal>
  );
}
