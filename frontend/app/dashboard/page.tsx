"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { PageLoader } from "@/components/ui/Spinner";

// Placeholder shell — the full form list and CRUD land in the next commit.
export default function DashboardPage() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-6 py-8 md:px-10">
        <h1 className="text-2xl font-semibold text-ink">My forms</h1>
        <PageLoader label="Setting things up…" />
      </main>
    </div>
  );
}
