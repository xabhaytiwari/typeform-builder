"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useUpdateFormSettings } from "@/lib/hooks/forms";
import { useToast } from "@/components/ui/Toast";
import type { FormDetail } from "@/lib/types";

interface SettingsModalProps {
  form: FormDetail;
  open: boolean;
  onClose: () => void;
}

// Theme options are shown but disabled — a "Coming soon" placeholder, as the
// assignment allows. The thank-you message is fully functional.
const THEMES = ["default", "midnight", "sunrise", "forest"];

export function SettingsModal({ form, open, onClose }: SettingsModalProps) {
  const { toast } = useToast();
  const updateSettings = useUpdateFormSettings(form.id);
  const [message, setMessage] = useState(form.settings.thank_you_message);

  useEffect(() => {
    if (open) setMessage(form.settings.thank_you_message);
  }, [open, form.settings.thank_you_message]);

  const save = () => {
    updateSettings.mutate(
      { ...form.settings, thank_you_message: message.trim() || form.settings.thank_you_message },
      {
        onSuccess: () => {
          toast("Settings saved", "success");
          onClose();
        },
        onError: () => toast("Could not save settings", "error"),
      },
    );
  };

  return (
    <Modal open={open} onClose={onClose} title="Form settings" className="max-w-lg">
      <div className="space-y-6">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">
            Thank-you screen message
          </label>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={2}
            placeholder="Shown after someone submits the form"
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink-soft">
            Theme
            <ComingSoon />
          </label>
          <div className="grid grid-cols-4 gap-2">
            {THEMES.map((theme) => (
              <button
                key={theme}
                disabled
                title="Coming soon"
                className="cursor-not-allowed rounded-lg border border-line bg-panel px-2 py-2 text-xs capitalize text-muted opacity-70"
              >
                {theme}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-line bg-panel/50 p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-ink-soft">
            More options <ComingSoon />
          </p>
          <ul className="mt-2 space-y-1 text-sm text-muted">
            <li>Custom fonts &amp; background colors</li>
            <li>Redirect on completion</li>
            <li>Response limits &amp; scheduling</li>
          </ul>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={save} loading={updateSettings.isPending}>
          Save
        </Button>
      </div>
    </Modal>
  );
}

function ComingSoon() {
  return (
    <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-accent">
      Coming soon
    </span>
  );
}
