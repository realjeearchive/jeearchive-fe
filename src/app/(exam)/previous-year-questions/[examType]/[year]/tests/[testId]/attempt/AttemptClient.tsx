// src/app/(exam)/previous-year-questions/[examType]/[year]/tests/[testId]/attempt/AttemptClient.tsx
"use client";

import { useSearchParams } from "next/navigation";
import { useTestEngineStore } from "@/features/tests/testEngineStore";
import { useLoadTestSession } from "@/features/tests/useLoadTestSession";
import dynamic from "next/dynamic";

const TestPlayerLayout = dynamic(
  () => import("@/components/testPlayer/TestPlayerLayout/TestPlayerLayout").then((mod) => mod.TestPlayerLayout),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen items-center justify-center bg-zinc-900 text-white">
        <Loader label="Loading Test Interface..." size="h-6 w-6" />
      </div>
    )
  }
);
import { Loader } from "@/components/ui/loader";

interface AttemptClientProps {
  year: string;
  testId: string;
  examType: string; // Added to enable dynamic routing
}

export function AttemptClient({ year, testId, examType }: AttemptClientProps) {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sid");

  const { loading, error } = useLoadTestSession(sessionId);
  const isInitialized = useTestEngineStore((s) => s.isInitialized);

  // ---------------- UI STATES ----------------

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-900 text-white">
        <Loader label="Initializing Test Environment..." size="h-6 w-6" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-zinc-900 text-red-500">
        <p className="text-lg font-semibold">{error}</p>
        <a
          // 🔥 DYNAMIC LINK: Uses the examType prop correctly
          href={`/previous-year-questions/${examType}/${year}/tests/${testId}`}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition-colors"
        >
          Return to Instructions
        </a>
      </div>
    );
  }

  if (!isInitialized) return null;

  return <TestPlayerLayout />;
}
