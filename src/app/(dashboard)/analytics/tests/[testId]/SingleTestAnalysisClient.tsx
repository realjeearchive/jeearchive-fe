"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./analysis.module.css";
import dynamic from "next/dynamic";

const AnalysisLayout = dynamic(() => import("@/components/analytics/TestAnalysis/AnalysisLayout").then(mod => mod.AnalysisLayout));
import { AlertTriangle, BookOpen, RefreshCw } from "lucide-react";
import { Loader } from "@/components/ui/loader";

import { RateLimitModal } from "@/components/ui/RateLimitModal/RateLimitModal";
import { useRateLimitStore } from "@/store/useRateLimitStore";
import { useShallow } from "zustand/react/shallow";

import { findTestById } from "@/store/useAnalyticsStore";
import { useAnalyticsQuery } from "@/features/analytics/useAnalyticsQuery";
import { useSingleTestStore } from "@/store/useSingleTestStore";
import { formatDate } from "@/lib/formatDate";

interface SingleTestAnalysisClientProps {
  testId: string;
}

function SingleTestAnalysisInner({ testId }: SingleTestAnalysisClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const createdAtParam = searchParams.get("t");

  const { data: rawAnalytics, isLoading: isAnalyticsLoading, isError: isAnalyticsError } = useAnalyticsQuery();
  const { data, isLoading: isTestLoading, error, fetchData, clearData } = useSingleTestStore(
    useShallow((s) => ({ data: s.data, isLoading: s.isLoading, error: s.error, fetchData: s.fetchData, clearData: s.clearData }))
  );
  const [localError, setLocalError] = useState<string | null>(null);

  const isRateLimited = useRateLimitStore((s) => s.isRateLimited);

  // Fast path: createdAt came in on the link, so fetch the single test
  // immediately without waiting on the analytics window.
  useEffect(() => {
    if (!testId || !createdAtParam) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clears a stale error right before kicking off a new async fetch; the fetch itself is the external side effect this syncs with.
    setLocalError(null);
    fetchData(testId, createdAtParam).catch((err: unknown) => {
      console.error("[SingleTestAnalysis] Error:", err);
      if (!useRateLimitStore.getState().isRateLimited) {
        setLocalError("Connection drop. Please check your internet and refresh.");
      }
    });
  }, [testId, createdAtParam, fetchData]);

  // No ?t=: resolve the test's createdAt from the analytics window (shared
  // with AnalyticsPageClient via TanStack Query, so this is usually already
  // cached) before fetching the single test.
  useEffect(() => {
    if (!testId || createdAtParam) return;
    if (!rawAnalytics) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- clears a stale error right before resolving the test and kicking off a new async fetch.
    setLocalError(null);
    const testDetail = findTestById(rawAnalytics, testId);

    if (!testDetail) {
      setLocalError("Test not found. It may have been removed.");
      return;
    }

    fetchData(testId, testDetail.created_at).catch((err: unknown) => {
      console.error("[SingleTestAnalysis] Error:", err);
      if (!useRateLimitStore.getState().isRateLimited) {
        setLocalError("Connection drop. Please check your internet and refresh.");
      }
    });
  }, [testId, createdAtParam, rawAnalytics, fetchData]);

  useEffect(() => {
    if (!testId || createdAtParam) return;
    if (isAnalyticsError && !useRateLimitStore.getState().isRateLimited) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncs local error state to the analytics query's own error status; not derivable at render time.
      setLocalError("Failed to load analytics data. Please try again.");
    }
  }, [testId, createdAtParam, isAnalyticsError]);

  useEffect(() => {
    return () => clearData();
  }, [testId, clearData]);

  // With ?t= present we don't wait on the (possibly slower) analytics
  // window to render - only on the single-test fetch.
  const isLoading = createdAtParam
    ? isTestLoading
    : isAnalyticsLoading || isTestLoading;

  if (isLoading && !isRateLimited) {
    return (
      <section className={styles.loaderContainer} aria-label="Loading test analysis">
        <Loader
          label={
            !createdAtParam && isAnalyticsLoading
              ? "Loading analytics data..."
              : "Crunching detailed test performance..."
          }
        />
      </section>
    );
  }

  if ((error || localError) && !isRateLimited) {
    return (
      <section className={styles.errorContainer} aria-label="Analysis error">
        <AlertTriangle size={32} className={styles.errorIcon} aria-hidden="true" />
        <div className={styles.errorTitle} role="alert">
          {error || localError}
        </div>
        <p className={styles.errorSubtext}>
          This could be due to network issues or missing data.
        </p>
        <div className={styles.errorActions}>
          <button
            onClick={() => router.push("/analytics")}
            className={styles.errorBackButton}
            aria-label="Back to analytics"
          >
            Back to Analytics
          </button>
          <button
            onClick={() => window.location.reload()}
            className={styles.errorRefreshButton}
            aria-label="Refresh page"
          >
            <RefreshCw size={14} aria-hidden="true" /> Refresh
          </button>
        </div>
      </section>
    );
  }

  if (!data) {
    return <RateLimitModal />;
  }

  const testContext = findTestById(rawAnalytics ?? null, testId);
  const formattedDate = formatDate(testContext ? testContext.created_at : new Date());

  const paperMeta = testContext?.paperMeta;
  const examRawName = testContext?.exam || "JEE_MAIN";

  let formattedExamName = examRawName.replace("_", " ");
  if (examRawName === "JEE_MAIN") formattedExamName = "JEE Main";
  if (examRawName === "JEE_ADVANCED") formattedExamName = "JEE Advanced";

  const year = paperMeta?.year || "";
  const month = paperMeta?.month || "";
  const shift = paperMeta?.shift ? `(${paperMeta.shift})` : "";

  let testName = [formattedExamName, year, month, shift].filter(Boolean).join(" ").trim();

  if (!year && !month) {
    testName = `${formattedExamName} Mock Test`;
  }

  return (
    <>
      <RateLimitModal />

      <section className={styles.pageContainer} aria-label={`Analysis for ${testName}`}>
        <div className={styles.headerWrapper}>
          <div className={styles.headerRow}>
            <div className={styles.testInfo}>
              <h1 className={styles.title}>{testName}</h1>
              <p className={styles.meta}>
                <span>{formattedDate}</span>
                <span className={styles.dot} aria-hidden="true"></span>
                <span>Full Test</span>
              </p>
            </div>
          </div>
        </div>

        <div className={styles.contentLayout}>
          <AnalysisLayout />
        </div>

        <div className={styles.footerActions}>
          <button
            className={`${styles.btn} ${styles.solutionsBtn}`}
            onClick={() => router.push(`/solutions/${testId}`)}
            aria-label="View solutions for this test"
          >
            <BookOpen size={14} aria-hidden="true" /> View Solutions
          </button>
        </div>
      </section>
    </>
  );
}

export function SingleTestAnalysisClient({ testId }: SingleTestAnalysisClientProps) {
  return (
    <Suspense
      fallback={
        <section className={styles.loaderContainer} aria-label="Loading test analysis">
          <Loader label="Crunching detailed test performance..." />
        </section>
      }
    >
      <SingleTestAnalysisInner testId={testId} />
    </Suspense>
  );
}