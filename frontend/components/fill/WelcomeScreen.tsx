"use client";

import { Button } from "@/components/ui/Button";
import type { FormDetail } from "@/lib/types";

export function WelcomeScreen({
  form,
  onStart,
}: {
  form: FormDetail;
  onStart: () => void;
}) {
  const count = form.questions.length;
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">
        {form.title}
      </h1>
      {form.description && (
        <p className="mt-4 text-lg text-muted">{form.description}</p>
      )}
      <div className="mt-10 flex items-center gap-4">
        <Button size="lg" onClick={onStart}>
          Start <span aria-hidden>→</span>
        </Button>
        <span className="text-sm text-muted">
          {count} {count === 1 ? "question" : "questions"}
          {" · "}takes a minute
        </span>
      </div>
      <p className="mt-6 text-xs text-muted">
        press <KbdKey>Enter</KbdKey> ↵
      </p>
    </div>
  );
}

function KbdKey({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-line bg-panel px-1.5 py-0.5 font-sans text-[11px] text-ink-soft">
      {children}
    </kbd>
  );
}
