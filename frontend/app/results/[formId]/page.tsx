"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

// Placeholder — the full results view lands in an upcoming commit.
export default function ResultsPage() {
  const { formId } = useParams<{ formId: string }>();
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <p className="text-muted">Results for form {formId}</p>
        <Link href="/dashboard" className="mt-4 inline-block text-accent">
          ← Back to dashboard
        </Link>
      </div>
    </div>
  );
}
