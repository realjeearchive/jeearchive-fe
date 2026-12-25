"use client";

import React, { Suspense } from "react";
import { useRouter } from "next/navigation";
import styles from "./analysis.module.css";
import dynamic from "next/dynamic";

const AnalysisLayout = dynamic(() => import("@/components/analytics/TestAnalysis/AnalysisLayout").then(mod => mod.AnalysisLayout));
import { FiBookOpen, FiAlertTriangle, FiRefreshCw } from "react-icons/fi";
import { Loader } from "@/components/ui/loader";

import { RateLimitModal } from "@/components/ui/RateLimitModal/RateLimitModal";
import { useRateLimitStore } from "@/store/useRateLimitStore";

import { findTestById } from "@/store/useAnalyticsStore";
import { useAnalyticsQuery } from "@/features/analytics/useAnalyticsQuery";
import { useSingleTestQuery } from "@/features/analytics/useSingleTestQuery";
import { formatDate } from "@/lib/formatDate";

interface SingleTestAnalysisClientProps {
  testId: string;
}

function SingleTestAnalysisInner({ testId }: SingleTestAnalysisClientProps) {
  const router = useRouter();
  const { data: rawAnalytics } = useAnalyticsQuery();
  const {
    data,
    isPending,
    error: testError,
    createdAt,
    isResolvingAttempt,
    isAttemptNotFound,
    isAnalyticsError,
  } = useSingleTestQuery(testId);

  const isRateLimited = useRateLimitStore((s) => s.isRateLimited);

  // With ?t= present we don't wait on the (possibly slower) analytics
  // window to render - only on the single-test fetch.
  const isLoading = isResolvingAttempt || (!!createdAt && isPending);

  const errorMessage = isAttemptNotFound
    ? "Test not found. It may have been removed."
    : isAnalyticsError
      ? "Failed to load analytics data. Please try again."
      : testError?.message ?? null;

  if (isLoading && !isRateLimited) {
    return (
      <section className={styles.loaderContainer} aria-label="Loading test analysis">
        <Loader
          label={
            isResolvingAttempt
              ? "Loading analytics data..."
              : "Crunching detailed test performance..."
          }
        />
      </section>
    );
  }

  if (errorMessage && !isRateLimited) {
    return (
      <section className={styles.errorContainer} aria-label="Analysis error">
        <FiAlertTriangle size={32} className={styles.errorIcon} aria-hidden="true" />
        <div className={styles.errorTitle} role="alert">
          {errorMessage}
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
            <FiRefreshCw size={14} aria-hidden="true" /> Refresh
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
            <FiBookOpen size={14} aria-hidden="true" /> View Solutions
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