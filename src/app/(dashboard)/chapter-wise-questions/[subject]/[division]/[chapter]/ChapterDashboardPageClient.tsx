"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useChapterInfoQuery } from "@/features/chapterWise/useChapterInfoQuery";
import { chapterConfig } from "@/features/chapterWise/config";
import { Loader } from "@/components/ui/loader";

const ChapterDashboard = dynamic(
  () => import("@/components/chapterwise/ChapterDashboard").then((mod) => mod.ChapterDashboard),
  { ssr: false } // Avoids hydration issues with heavy dashboard charts
);
import { RateLimitModal } from "@/components/ui/RateLimitModal/RateLimitModal";
import { useRateLimitStore } from "@/store/useRateLimitStore";

interface ChapterPageClientProps {
  subject: string;
  division: string;
  chapter: string;
}

// 🔥 NEW: Utility to cleanly format slugs into Title Case just in case
const formatSlugToTitle = (slug: string) => {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export function ChapterDashboardPageClient({
  subject,
  division,
  chapter,
}: ChapterPageClientProps) {
  const isRateLimited = useRateLimitStore((s) => s.isRateLimited);

  const { data, isPending: loading, isError } = useChapterInfoQuery(chapter);

  const divisionChapters = chapterConfig[division] || [];

  // 🔥 FIX: Apply the formatter as the fallback instead of the raw slug
  const exactChapterName =
    divisionChapters.find((c) => c.id === chapter)?.title || formatSlugToTitle(chapter);

  const error = isError && !isRateLimited;

  if (loading && !isRateLimited) {
    return (
      <section
        style={{ backgroundColor: "var(--bg-main)" }}
        className="flex min-h-screen w-full flex-1 items-center justify-center"
        aria-label="Loading chapter data"
      >
        <Loader label={`Loading ${exactChapterName}...`} />
      </section>
    );
  }

  if ((error || !data) && !isRateLimited) {
    return (
      <section
        style={{ backgroundColor: "var(--bg-main)" }}
        className="flex min-h-screen w-full flex-1 items-center justify-center text-[var(--text-secondary)]"
        aria-label="Error loading chapter"
      >
        <p role="alert">Failed to load chapter data. Please try again.</p>
      </section>
    );
  }

  return (
    <>
      <RateLimitModal />

      {data && (
        <section
          className="flex-1 w-full min-h-screen"
          style={{ backgroundColor: "var(--bg-main)" }}
          aria-label={`${exactChapterName} practice dashboard`}
        >
          {/* BreadcrumbList Structured Data */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: "https://jeearchive.com",
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "Chapter-wise Questions",
                    item: "https://jeearchive.com/chapter-wise-questions",
                  },
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: exactChapterName,
                    item: `https://jeearchive.com/chapter-wise-questions/${subject}/${division}/${chapter}`,
                  },
                ],
              }),
            }}
          />

          {/* LearningResource Schema */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "LearningResource",
                name: `${exactChapterName} - JEE Chapter-wise Practice`,
                description: `Practice ${exactChapterName} questions for JEE Main & Advanced with NTA interface`,
                url: `https://jeearchive.com/chapter-wise-questions/${subject}/${division}/${chapter}`,
                educationalLevel: "Higher Secondary",
                about: {
                  "@type": "Thing",
                  name: exactChapterName,
                },
                provider: {
                  "@type": "Organization",
                  name: "JEE Archive",
                  sameAs: "https://jeearchive.com",
                },
              }),
            }}
          />

          <ChapterDashboard
            data={data}
            subject={subject}
            chapterSlug={chapter}
            divisionSlug={division}
            chapterName={exactChapterName}
          />
        </section>
      )}
    </>
  );
}