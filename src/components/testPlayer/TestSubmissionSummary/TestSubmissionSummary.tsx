"use client";

import { useTestEngineStore } from "@/features/tests/testEngineStore";
import { useShallow } from "zustand/react/shallow";
import { queryClient } from "@/lib/queryClient";
import { markStaleAfterTestSubmit } from "@/lib/staleAfterSubmit";
import { DASHBOARD_QUERY_KEY } from "@/features/dashboard/useDashboardQuery";
import { fetchDashboardData } from "@/features/dashboard/api";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styles from "./TestSubmissionSummary.module.css";
import { toast } from "sonner";

export function TestSubmissionSummary() {
  const { sections, questionsById, formattedBannerText, submitTest } = useTestEngineStore(
    useShallow((s) => ({
      sections: s.sections,
      questionsById: s.questionsById,
      formattedBannerText: s.formattedBannerText,
      submitTest: s.submitTest,
    }))
  );
  const router = useRouter();
  const auto = useSearchParams().get("auto") === "1";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const hasAutoSubmitted = useRef(false);

  const summaryData = sections.map((section) => {
    const sectionQuestions = section.questions;
    const stats = {
      name: section.label,
      total: sectionQuestions.length,
      answered: 0,
      notAnswered: 0,
      marked: 0,
      answeredMarked: 0,
      notVisited: 0,
    };

    sectionQuestions.forEach((q) => {
      const state = questionsById[q.id];
      if (!state) return;
      if (state.status === "answered") stats.answered++;
      else if (state.status === "notAnswered") stats.notAnswered++;
      else if (state.status === "markedForReview") stats.marked++;
      else if (state.status === "answeredAndMarked") stats.answeredMarked++;
      else if (state.status === "notVisited") stats.notVisited++;
    });

    return stats;
  });

  const handleFinalSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await submitTest();
      markStaleAfterTestSubmit();

      try {
        const dashboardResponse = await fetchDashboardData();
        if (dashboardResponse.success && dashboardResponse.data) {
          queryClient.setQueryData(DASHBOARD_QUERY_KEY, dashboardResponse.data);
        }
      } catch (dashboardError) {
        console.error(
          "[TestPlayer: Submit] Failed to refresh dashboard data",
          dashboardError
        );
      }

      router.push("/dashboard");
    } catch (error) {
      console.error(
        "[TestPlayer: Submit] Final submission failed in UI layer",
        error
      );
      const message = "Submission failed. Your answers are safe — please try again.";
      toast.error(message);
      setSubmitError(message);
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!auto || hasAutoSubmitted.current) return;
    hasAutoSubmitted.current = true;
    handleFinalSubmit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto]);

  return (
    <main className={styles.pageWrapper} aria-label="Test submission summary">
      <header className={styles.topBanner}>
        <h1>
          {formattedBannerText || "JEE TEST UPDATED AS PER LATEST NTA PATTERN"}
        </h1>
      </header>

      <div className={styles.contentContainer}>
        <div className={styles.tableContainer}>
          <table className={styles.summaryTable} aria-label="Section-wise question status">
            <thead>
              <tr>
                <th>SECTION NAME</th>
                <th>NO. OF QUESTIONS</th>
                <th>ANSWERED</th>
                <th>NOT ANSWERED</th>
                <th>MARKED FOR REVIEW</th>
                <th>ANSWERED & MARKED</th>
                <th>NOT VISITED</th>
              </tr>
            </thead>
            <tbody>
              {summaryData.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.name}</td>
                  <td className={styles.centerAlign}>{row.total}</td>
                  <td className={styles.centerAlign}>{row.answered}</td>
                  <td className={styles.centerAlign}>{row.notAnswered}</td>
                  <td className={styles.centerAlign}>{row.marked}</td>
                  <td className={styles.centerAlign}>{row.answeredMarked}</td>
                  <td className={styles.centerAlign}>{row.notVisited}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.actionSection}>
          {submitError ? (
            <div role="alert" className={styles.submitErrorBox}>
              <p className={styles.promptText}>{submitError}</p>
              <div className={styles.btnRow}>
                <button
                  className={styles.yesBtn}
                  onClick={handleFinalSubmit}
                  disabled={isSubmitting}
                  aria-label="Retry test submission"
                >
                  {isSubmitting ? "Retrying..." : "Retry submission"}
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className={styles.promptText}>
                {auto
                  ? "Time is up. Submitting your test..."
                  : "Are you sure you wish to submit this test for marking?"}
              </p>
              <div className={styles.btnRow}>
                {!auto && (
                  <button
                    className={styles.noBtn}
                    onClick={() => router.back()}
                    disabled={isSubmitting}
                    aria-label="Go back to test paper"
                  >
                    No! Go Back to Paper
                  </button>
                )}
                <button
                  className={styles.yesBtn}
                  onClick={handleFinalSubmit}
                  disabled={isSubmitting}
                  aria-label="Confirm test submission"
                >
                  {isSubmitting ? "Submitting..." : "Yes! Submit the Test"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
