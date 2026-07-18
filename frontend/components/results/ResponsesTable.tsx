"use client";

import { EmptyState } from "@/components/ui/EmptyState";
import { formatDateTime } from "@/lib/format";
import type { FormDetail, ResponseListItem } from "@/lib/types";

interface ResponsesTableProps {
  form: FormDetail;
  items: ResponseListItem[];
  onOpen: (responseId: string) => void;
}

export function ResponsesTable({ form, items, onOpen }: ResponsesTableProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon="📭"
        title="No responses yet"
        description={
          form.status === "published"
            ? "Share your form's link to start collecting responses."
            : "Publish your form and share the link to start collecting responses."
        }
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <table className="w-full text-sm">
        <thead className="bg-panel text-left text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-4 py-3 font-medium">#</th>
            <th className="px-4 py-3 font-medium">Submitted</th>
            <th className="px-4 py-3 font-medium">Answers</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((item, index) => (
            <tr
              key={item.id}
              onClick={() => onOpen(item.id)}
              className="cursor-pointer transition-colors hover:bg-panel"
            >
              <td className="px-4 py-3 text-muted">{index + 1}</td>
              <td className="px-4 py-3 text-ink">{formatDateTime(item.submitted_at)}</td>
              <td className="px-4 py-3 text-muted">
                {item.answer_count} of {form.questions.length}
              </td>
              <td className="px-4 py-3 text-right text-accent">View →</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
