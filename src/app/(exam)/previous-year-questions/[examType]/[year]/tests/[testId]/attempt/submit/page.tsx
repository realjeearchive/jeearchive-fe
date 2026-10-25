import type { Metadata } from "next";
import { Suspense } from "react";

import { SubmitClient } from "./SubmitClient";
import { Loader } from "@/components/ui/loader";

interface SubmitPageProps {
  params: Promise<{ examType: string; year: string; testId: string }>;
}

export async function generateMetadata({ params }: SubmitPageProps): Promise<Metadata> {
  const { examType, year } = await params;
  const displayTitle = examType === "jee-advanced" ? "JEE Advanced" : "JEE Main";
  
  return {
    title: `${displayTitle} ${year} Test Submitted - Results | JEE Archive`,
    description: `View your ${displayTitle} ${year} mock test results. Check score, correct answers, and detailed solutions for each question.`,
    robots: {
      index: false, // Don't index personal results
      follow: false,
    },
  };
}

export default async function SubmitPage(props: SubmitPageProps) {
  await props.params;
  return (
    <main style={{ backgroundColor: "#fff", minHeight: "100vh" }}>
      <Suspense fallback={
        <div className="flex h-screen items-center justify-center bg-zinc-900 text-white">
          <Loader label="Loading your submission..." size="h-6 w-6" />
        </div>
      }>
        <SubmitClient />
      </Suspense>
    </main>
  );
}