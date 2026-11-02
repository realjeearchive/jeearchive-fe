"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import { FiTrendingUp, FiAward } from "react-icons/fi";
import styles from "./PercentileCard.module.css";
// 🔥 FIX: Imported AnalyticsDataPayload to replace the 'any' type
import { AllTestDetail, AnalyticsDataPayload } from "@/store/useAnalyticsStore";
import { useAnalyticsQuery } from "@/features/analytics/useAnalyticsQuery";
import { useUserStore } from "@/store/userStore";

interface Props {
  myScore: number;
  examType?: "MAIN" | "ADVANCED";
  userCategory?: string;
}

// 🔥 FIX: Replaced 'any' with 'AnalyticsDataPayload | null'
const findTestById = (
  rawAnalytics: AnalyticsDataPayload | null,
  testId: string
): AllTestDetail | null => {
  if (!rawAnalytics || !testId) return null;

  if (rawAnalytics.overall?.allTests) {
    const found = rawAnalytics.overall.allTests.find((t: AllTestDetail) => t.id === testId);
    if (found) return found;
  }
  if (rawAnalytics.jeeMain?.allTests) {
    const found = rawAnalytics.jeeMain.allTests.find((t: AllTestDetail) => t.id === testId);
    if (found) return found;
  }
  if (rawAnalytics.jeeAdvanced?.allTests) {
    const found = rawAnalytics.jeeAdvanced.allTests.find((t: AllTestDetail) => t.id === testId);
    if (found) return found;
  }

  return null;
};

export const PercentileCard = ({
  myScore,
  examType: explicitExamType,
  userCategory,
}: Props) => {
  const params = useParams();
  const { data: rawAnalytics } = useAnalyticsQuery();
  const profileCategory = useUserStore((s) => s.profile?.category);

  const [isLoading, setIsLoading] = useState(true);
  const [predictionValue, setPredictionValue] = useState<string>("0");
  const [error, setError] = useState("");

  const currentTest = useMemo(() => {
    const testId = params?.testId as string;
    return testId && rawAnalytics ? findTestById(rawAnalytics, testId) : null;
  }, [params?.testId, rawAnalytics]);

  const currentExamType = useMemo(() => {
    if (explicitExamType) return explicitExamType;
    if (currentTest?.exam === "JEE_ADVANCED") return "ADVANCED";
    return "MAIN";
  }, [explicitExamType, currentTest]);

  const effectiveCategory = userCategory || profileCategory || "General";

  const isAdvanced = currentExamType === "ADVANCED";

useEffect(() => {
    const fetchPrediction = async () => {
      try {
        setIsLoading(true);
        setError("");

        // Route ALL requests through our internal Next.js proxy. No year is
        // sent: the upstream predictor only has 2025 data and rejects any
        // other year, so the proxy's 2025 default must always apply.
        const query = new URLSearchParams({
          examType: currentExamType,
          score: String(myScore),
          category: effectiveCategory,
        });
        const res = await fetch(`/api/percentile?${query}`);

        if (!res.ok) throw new Error("Failed to fetch prediction");

        const data = await res.json();

        if (isAdvanced) {
          const rank = data.estimated_rank ?? data.estimated_category_rank;
          
          if (rank) {
            setPredictionValue(rank.toLocaleString("en-IN"));
          } else if (data.start_rank && data.end_rank) {
            setPredictionValue(`${data.start_rank.toLocaleString("en-IN")} - ${data.end_rank.toLocaleString("en-IN")}`);
          } else {
            setPredictionValue("N/A");
          }
        } else {
          const pct = data.estimated_percentile;
          
          if (pct && !isNaN(pct)) {
            setPredictionValue(parseFloat(pct).toFixed(2));
          } else {
            setPredictionValue("N/A");
          }
        }
      } catch {
        setError("Prediction unavailable right now.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPrediction();
  }, [myScore, currentExamType, effectiveCategory, isAdvanced]);

  return (
    <section className={styles.container} aria-label={isAdvanced ? "Predicted rank" : "Predicted percentile"}>
      <div className={styles.bgGradient} aria-hidden="true" />
      <div className={styles.bgGlowAnimated} aria-hidden="true" />

      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.iconBox} aria-hidden="true">
            {isAdvanced ? <FiAward size={16} /> : <FiTrendingUp size={16} />}
          </div>
          <span className={styles.headerTitle}>
            {isAdvanced ? "Predicted Rank" : "Predicted Percentile"}
          </span>
        </div>

        <div className={styles.mainContent}>
          <div className={styles.valueWrapper}>
            {isLoading ? (
              <div className={styles.loadingWrapper} role="status" aria-label="Calculating prediction">
                <span className={styles.loader} aria-hidden="true"></span>
                <span className={styles.loadingText}>Calculating...</span>
              </div>
            ) : error ? (
              <div className={styles.errorText} role="alert">{error}</div>
            ) : (
              <div className={styles.percentileValue}>
                {isAdvanced && predictionValue !== "N/A" && (
                  <span className={styles.percentileSymbol}># </span>
                )}
                {predictionValue}
                {!isAdvanced && predictionValue !== "N/A" && (
                  <span className={styles.percentileSymbol}> %ile</span>
                )}
              </div>
            )}
          </div>

          <div className={styles.disclaimer}>
            <div className={styles.disclaimerDot} aria-hidden="true" />
            <p className={styles.disclaimerText}>
              {isAdvanced
                ? "Estimated category rank based on historical cutoffs."
                : "Estimated based on paper difficulty and historical cutoff data."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};