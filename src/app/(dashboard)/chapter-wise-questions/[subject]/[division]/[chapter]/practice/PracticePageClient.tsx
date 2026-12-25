"use client";

import React, { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { useChapterInfoQuery } from "@/features/chapterWise/useChapterInfoQuery";
import { QuestionListItem } from "@/features/chapterWise/api";
import {
  QuestionData,
  Subject,
  SectionType,
} from "@/components/chapterwise/ChapterWiseInterface";
import { chapterConfig } from "@/features/chapterWise/config";
import { sortQuestions } from "@/features/chapterWise/utils";
import { Loader } from "@/components/ui/loader";
import { negativeMarkSize } from "@/utils/marks";
import { normalizeQuestionType, practiceSection, buildOptions, firstImage } from "@/features/questions/normalize";

const ChapterWiseInterface = dynamic(
  () => import("@/components/chapterwise/ChapterWiseInterface").then((mod) => mod.ChapterWiseInterface),
  { ssr: false } // Client-side only because it relies on window and heavy DOM measurements
);

interface PracticePageClientProps {
  subject: string;
  division: string;
  chapter: string;
}

const getSubjectFromSlug = (slug: string): Subject => {
  const s = slug.toLowerCase();
  if (s === "maths" || s === "mathematics") return "Mathematics";
  if (s === "chemistry") return "Chemistry";
  return "Physics";
};

// 🔥 NEW: Utility to cleanly format slugs into Title Case
const formatSlugToTitle = (slug: string) => {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export function PracticePageClient({
  subject,
  division,
  chapter,
}: PracticePageClientProps) {
  const searchParams = useSearchParams();

  const { data, isPending: loading } = useChapterInfoQuery(chapter);

  const divisionChapters = chapterConfig[division] || [];
  
  // 🔥 FIX: Apply the formatter as the fallback
  const exactChapterName =
    divisionChapters.find((c) => c.id === chapter)?.title || formatSlugToTitle(chapter);

  const examType = searchParams.get("type") || "main";

  const questions: QuestionData[] = useMemo(() => {
    if (!data) return [];

    const filterYears = searchParams.get("years")?.split(",").map(Number) || [];
    const filterSessions = searchParams.get("sessions")?.split(",") || [];
    const filterDates = searchParams.get("dates")?.split(",") || [];
    const filterShifts = searchParams.get("shifts")?.split(",") || [];

    const validSubject = getSubjectFromSlug(subject);
    let sourceQuestions = examType === "advanced" ? data.jeeAdvanced : data.jeeMain;

    const hasFilters =
      filterYears.length > 0 ||
      filterSessions.length > 0 ||
      filterDates.length > 0 ||
      filterShifts.length > 0;

    if (hasFilters) {
      sourceQuestions = sourceQuestions.filter((q: QuestionListItem) => {
        const p = q.papers;
        if (filterYears.length > 0 && (!p?.year || !filterYears.includes(p.year))) return false;
        if (filterSessions.length > 0 && (!p?.session || !filterSessions.includes(p.session))) return false;
        const dateStr = p?.date && p?.month ? `${p.date} ${p.month}` : null;
        if (filterDates.length > 0 && (!dateStr || !filterDates.includes(dateStr))) return false;
        if (filterShifts.length > 0 && (!p?.shift || !filterShifts.includes(p.shift))) return false;
        return true;
      });
    }

    const sortedQuestions = sortQuestions(sourceQuestions);

    return sortedQuestions.map((q: QuestionListItem, index: number) => {
      const { kind } = normalizeQuestionType(q.type);
      const options = kind === "numerical" ? [] : buildOptions(q.options);

      const isCorrect = q.attemptStatus === "Successfully attempted";
      const isIncorrect = q.attemptStatus === "Not successfully done";

      return {
        id: q.id,
        number: index + 1,
        subject: validSubject,
        section: practiceSection(q.type) as SectionType,
        comprehensionContent: q.comprehensionContent,
        comprehensionImageUrl: firstImage(q.comprehensionImage) ?? undefined,
        text: q.content,
        hasImage: !!firstImage(q.image),
        imageUrl: firstImage(q.image) ?? undefined,
        options,
        correctAnswer: Array.isArray(q.correctAnswer)
          ? q.correctAnswer
          : [q.correctAnswer].filter(Boolean),
        status: (isCorrect ? "correct" : isIncorrect ? "incorrect" : "unattempted") as QuestionData["status"],
        userAnswer: null,
        isBookmarked: q.isBookmarked || false,
        solution: q.solution?.text || "<p>No solution provided.</p>",
        stats: { userTime: "0s", avgTime: "1m 30s", accuracy: 50 },
        meta: {
          difficulty: "Medium",
          marksPos: q.positiveMarks || 4,
          marksNeg: negativeMarkSize(q.negativeMarks),
        },
        chapter: exactChapterName,
        topic: "Practice",
      };
    });
  }, [data, subject, examType, searchParams, exactChapterName]);

  if (loading) {
    return (
      <section
        className="flex h-screen items-center justify-center bg-[var(--bg-main)]"
        aria-label="Loading practice questions"
      >
        <Loader label={`Preparing ${exactChapterName} practice...`} />
      </section>
    );
  }

  return (
    <ChapterWiseInterface
      questions={questions}
      chapterName={exactChapterName}
      subject={getSubjectFromSlug(subject)}
    />
  );
}