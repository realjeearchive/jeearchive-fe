"use client";

import { useMemo } from "react";
import { useBookmarksQuery } from "@/features/bookmarks/useBookmarksQuery";
import { ChapterWiseInterface, QuestionData } from "@/components/chapterwise/ChapterWiseInterface";
import { Loader } from "@/components/ui/loader";
import { useRouter } from "next/navigation";
import { FiBookmark } from "react-icons/fi";
import Styles from "./bookmarkPractice.module.css";
import { negativeMarkSize } from "@/utils/marks";
import { chapterTitle } from "@/features/chapterWise/utils";
import { practiceSection, buildOptions, firstImage, normalizeQuestionType } from "@/features/questions/normalize";

export default function BookmarkPracticeContent() {
  const router = useRouter();
  const { data: bookmarks = [], isPending, isError } = useBookmarksQuery();

  const sessionQuestions = useMemo(() => {
    if (isPending || bookmarks.length === 0) return [];

    return bookmarks.map((q, index) => {
      const { kind } = normalizeQuestionType(q.type);
      const options = kind === "numerical" ? [] : buildOptions(q.options);

      return {
        id: q.id,
        number: index + 1,
        subject: q.subject || "Mixed",
        section: practiceSection(q.type) as unknown as QuestionData["section"],
        comprehensionContent: q.comprehensionContent,
        comprehensionImageUrl: firstImage(q.comprehensionImage) ?? undefined,
        text: q.content,
        hasImage: !!firstImage(q.image),
        imageUrl: firstImage(q.image) ?? undefined,
        options,
        correctAnswer: Array.isArray(q.correctAnswer)
          ? q.correctAnswer
          : [q.correctAnswer].filter(Boolean),
        status: "unattempted" as unknown as QuestionData["status"],
        userAnswer: null,
        isBookmarked: true,
        solution: q.solution?.text || "<p>No detailed solution available.</p>",
        stats: { userTime: "0s", avgTime: "--", accuracy: 0 },
        meta: {
          difficulty: "Medium" as const,
          marksPos: q.positiveMarks || 4,
          marksNeg: negativeMarkSize(q.negativeMarks),
        },
        chapter: chapterTitle(q.chapter) || "Saved Bookmark",
        topic: "Revision",
      };
    });
  }, [isPending, bookmarks]);

  if (isPending) {
    return (
      <section className={Styles.fullScreenWrapper} aria-label="Loading bookmarks practice">
        <Loader label="Preparing practice arena..." />
      </section>
    );
  }

  if (isError) {
    return (
      <section className={Styles.errorState} aria-label="Bookmarks practice error">
        <p style={{ fontSize: "14px", fontWeight: 500 }} role="alert">
          Failed to load bookmarks. Please refresh.
        </p>
        <button
          onClick={() => router.push("/bookmarks")}
          className={Styles.errorBtn}
          aria-label="Go back to bookmarks"
        >
          Go Back
        </button>
      </section>
    );
  }

  if (sessionQuestions.length === 0) {
    return (
      <section className={Styles.emptyState} aria-label="No bookmarks to practice">
        <FiBookmark size={32} color="#36312F" aria-hidden="true" />
        <p className={Styles.emptyText}>No bookmarks found to practice.</p>
        <button
          onClick={() => router.push("/dashboard")}
          className={Styles.dashboardReturnBtn}
          aria-label="Return to dashboard"
        >
          Return to Dashboard
        </button>
      </section>
    );
  }

  return (
    <section className={Styles.fullScreenWrapper} aria-label="Bookmarks practice session">
      <ChapterWiseInterface
        questions={sessionQuestions}
        chapterName="My Bookmarks"
        subject="Mixed"
      />
    </section>
  );
}