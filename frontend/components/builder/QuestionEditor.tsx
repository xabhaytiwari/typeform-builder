"use client";

import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { QUESTION_TYPES, defaultOptions } from "@/lib/questionTypes";
import type { Question, QuestionOptions, QuestionType } from "@/lib/types";
import { ChoicesEditor } from "./ChoicesEditor";

interface QuestionEditorProps {
  question: Question;
  onChange: (patch: Partial<Question>) => void;
  onDelete: () => void;
}

export function QuestionEditor({ question, onChange, onDelete }: QuestionEditorProps) {
  const options = question.options ?? {};
  const setOptions = (next: QuestionOptions) => onChange({ options: next });

  const changeType = (type: QuestionType) => {
    // Reset options to that type's defaults so stale config never lingers.
    onChange({ type, options: defaultOptions(type) ?? {} });
  };

  return (
    <div className="tf-scroll flex w-80 shrink-0 flex-col overflow-y-auto border-l border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">
          Question settings
        </h2>
      </div>

      <div className="flex flex-col gap-5 p-4">
        <Field label="Type">
          <select
            value={question.type}
            onChange={(e) => changeType(e.target.value as QuestionType)}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink tf-focus-ring"
          >
            {QUESTION_TYPES.map((t) => (
              <option key={t.type} value={t.type}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Question">
          <Textarea
            value={question.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Type your question"
            rows={2}
          />
        </Field>

        <Field label="Description" hint="Optional help text">
          <Textarea
            value={question.description ?? ""}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Add a description"
            rows={2}
          />
        </Field>

        {(question.type === "multiple_choice" || question.type === "dropdown") && (
          <Field label="Options">
            <ChoicesEditor options={options} onChange={setOptions} />
          </Field>
        )}

        {question.type === "multiple_choice" && (
          <Row label="Allow multiple selections">
            <Switch
              checked={Boolean(options.allow_multiple)}
              onChange={(v) => setOptions({ ...options, allow_multiple: v })}
              label="Allow multiple selections"
            />
          </Row>
        )}

        {question.type === "number" && (
          <Field label="Range" hint="Leave blank for no limit">
            <div className="flex gap-2">
              <Input
                type="number"
                value={options.min ?? ""}
                onChange={(e) =>
                  setOptions({
                    ...options,
                    min: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                placeholder="Min"
              />
              <Input
                type="number"
                value={options.max ?? ""}
                onChange={(e) =>
                  setOptions({
                    ...options,
                    max: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                placeholder="Max"
              />
            </div>
          </Field>
        )}

        {question.type === "rating" && (
          <Field label="Number of stars">
            <Input
              type="number"
              min={2}
              max={10}
              value={options.steps ?? 5}
              onChange={(e) =>
                setOptions({ ...options, steps: Number(e.target.value) || 5 })
              }
            />
          </Field>
        )}

        <Row label="Required">
          <Switch
            checked={question.required}
            onChange={(v) => onChange({ required: v })}
            label="Required"
          />
        </Row>

        <div className="border-t border-line pt-4">
          <Button variant="ghost" className="w-full text-danger" onClick={onDelete}>
            🗑 Delete question
          </Button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink-soft">
        {label}
        {hint && <span className="ml-2 font-normal text-muted">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-ink-soft">{label}</span>
      {children}
    </div>
  );
}
