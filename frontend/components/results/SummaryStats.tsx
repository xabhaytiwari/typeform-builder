"use client";

import { typeMeta } from "@/lib/questionTypes";
import type { FormStats, QuestionStats } from "@/lib/types";

export function SummaryStats({ stats }: { stats: FormStats }) {
  return (
    <div className="space-y-4">
      {stats.questions.map((q, index) => (
        <QuestionStatCard key={q.question_id} stats={q} index={index} />
      ))}
    </div>
  );
}

function QuestionStatCard({ stats, index }: { stats: QuestionStats; index: number }) {
  const meta = typeMeta(stats.type);
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <span className="text-sm text-muted">{index + 1}.</span>
          <div>
            <h3 className="font-medium text-ink">
              {stats.title || "Untitled question"}
            </h3>
            <p className="text-xs text-muted">{meta.label}</p>
          </div>
        </div>
        <span className="shrink-0 text-xs text-muted">
          {stats.answered_count}{" "}
          {stats.answered_count === 1 ? "answer" : "answers"}
        </span>
      </div>

      {stats.choices && <ChoiceBars stats={stats} />}
      {stats.average != null && <NumericSummary stats={stats} />}
      {stats.recent_texts && <RecentTexts texts={stats.recent_texts} />}

      {stats.answered_count === 0 &&
        !stats.choices &&
        stats.average == null &&
        !stats.recent_texts?.length && (
          <p className="text-sm text-muted">No answers yet.</p>
        )}
    </div>
  );
}

function ChoiceBars({ stats }: { stats: QuestionStats }) {
  const choices = stats.choices ?? [];
  const total = choices.reduce((sum, c) => sum + c.count, 0);
  return (
    <div className="space-y-2.5">
      {choices.map((choice) => {
        const percent = total > 0 ? Math.round((choice.count / total) * 100) : 0;
        return (
          <div key={choice.label}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-ink-soft">{choice.label}</span>
              <span className="text-muted">
                {choice.count} · {percent}%
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-panel">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        );
      })}
      {total === 0 && <p className="text-sm text-muted">No answers yet.</p>}
    </div>
  );
}

function NumericSummary({ stats }: { stats: QuestionStats }) {
  const tiles = [
    { label: "Average", value: stats.average },
    { label: "Min", value: stats.minimum },
    { label: "Max", value: stats.maximum },
  ];
  return (
    <div className="grid grid-cols-3 gap-3">
      {tiles.map((tile) => (
        <div key={tile.label} className="rounded-xl bg-panel p-3 text-center">
          <p className="text-xs text-muted">{tile.label}</p>
          <p className="mt-1 text-xl font-semibold text-ink">
            {tile.value ?? "—"}
          </p>
        </div>
      ))}
    </div>
  );
}

function RecentTexts({ texts }: { texts: string[] }) {
  if (texts.length === 0) {
    return <p className="text-sm text-muted">No answers yet.</p>;
  }
  return (
    <ul className="space-y-2">
      {texts.map((text, i) => (
        <li
          key={i}
          className="rounded-lg border border-line bg-panel px-3 py-2 text-sm text-ink-soft"
        >
          {text}
        </li>
      ))}
    </ul>
  );
}
