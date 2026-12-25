"use client";

import { useSearchParams } from "next/navigation";
import { Loader } from "@/components/ui/loader";
import { useLoadTestSession } from "@/features/tests/useLoadTestSession";
import { TestSubmissionSummary } from "@/components/testPlayer/TestSubmissionSummary/TestSubmissionSummary";

export function SubmitClient() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sid");

  const { loading, error } = useLoadTestSession(sessionId);

  if (!sessionId) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-zinc-900 text-red-500">
        <p className="text-lg font-semibold">Session not found. Go back and start the test again.</p>
        <a
          href="../attempt"
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition-colors"
        >
          Back to test
        </a>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-900 text-white">
        <Loader label="Loading your submission..." size="h-6 w-6" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-zinc-900 text-red-500">
        <p className="text-lg font-semibold">{error}</p>
        <a
          href={`../attempt?sid=${encodeURIComponent(sessionId)}`}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition-colors"
        >
          Back to test
        </a>
      </div>
    );
  }

  return <TestSubmissionSummary />;
}
