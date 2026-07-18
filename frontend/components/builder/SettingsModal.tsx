"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";
import { useUpdateFormSettings } from "@/lib/hooks/forms";
import { FORM_THEMES } from "@/lib/themes";
import { useToast } from "@/components/ui/Toast";
import type { FormDetail } from "@/lib/types";

interface SettingsModalProps {
  form: FormDetail;
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ form, open, onClose }: SettingsModalProps) {
  const { toast } = useToast();
  const updateSettings = useUpdateFormSettings(form.id);
  const [message, setMessage] = useState(form.settings.thank_you_message);
  const [theme, setThemeChoice] = useState(form.settings.theme);

  useEffect(() => {
    if (open) {
      setMessage(form.settings.thank_you_message);
      setThemeChoice(form.settings.theme);
    }
  }, [open, form.settings.thank_you_message, form.settings.theme]);

  const save = () => {
    updateSettings.mutate(
      {
        theme,
        thank_you_message: message.trim() || form.settings.thank_you_message,
      },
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
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">
            Theme
            <span className="ml-2 font-normal text-muted">
              applies to the public form
            </span>
          </label>
          <div className="grid grid-cols-4 gap-2">
            {FORM_THEMES.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setThemeChoice(t.name)}
                aria-pressed={theme === t.name}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-lg border p-2 text-xs transition-colors",
                  theme === t.name
                    ? "border-accent ring-1 ring-accent text-ink"
                    : "border-line text-muted hover:border-muted",
                )}
              >
                <span
                  className="flex h-8 w-full items-center justify-center rounded-md border border-line"
                  style={{ backgroundColor: t.swatch.bg }}
                >
                  <span
                    className="h-2.5 w-6 rounded-full"
                    style={{ backgroundColor: t.swatch.accent }}
                  />
                </span>
                {t.label}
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
