"use client";

import React from "react";
import { useParams } from "next/navigation";
import { ScoreCard } from "../ScoreCard/ScoreCard";
import { PercentileCard } from "../PercentileCard/PercentileCard";
import { KeyStatsGrid } from "../KeyStatsGrid/KeyStatsGrid";
import { SubjectSummaryTable } from "../SubjectSummaryTable/SubjectSummaryTable";
import { ScoreDistribution } from "../ScoreDistribution/ScoreDistribution";
import styles from "./OverviewTab.module.css";

import { useSingleTestQuery } from "@/features/analytics/useSingleTestQuery";
import { findTestById } from "@/store/useAnalyticsStore";
import { useAnalyticsQuery } from "@/features/analytics/useAnalyticsQuery";
import { transformSingleTestData } from "@/features/analytics/singleTestTransformer";

export const OverviewTab = () => {
  const { testId } = useParams<{ testId: string }>();
  const { data } = useSingleTestQuery(testId);
  const { data: rawAnalytics } = useAnalyticsQuery();
  const paperTotalMarks = findTestById(rawAnalytics ?? null, testId)?.paperMeta?.totalMarks;
  const uiData = transformSingleTestData(data ?? null, paperTotalMarks);

  if (!uiData) return null;

  return (
    <div className={styles.container}>
      <div className={styles.heroRow}>
        <div className={styles.heroRowScoreCol}>
          <ScoreCard meta={uiData.meta} subjects={uiData.subjects} />
        </div>
        <div className={styles.heroRowPercentileCol}>
          <PercentileCard myScore={uiData.meta.myScore} />
        </div>
      </div>

      <section aria-label="Key statistics">
        <KeyStatsGrid meta={uiData.meta} stats={uiData.stats} />
      </section>

      <div className={styles.detailsRow}>
        <div className={styles.detailsRowSubjectCol}>
          <SubjectSummaryTable subjects={uiData.subjects} />
        </div>
        <div className={styles.detailsRowBenchmarkCol}>
          <ScoreDistribution meta={uiData.meta} subjects={uiData.subjects} />
        </div>
      </div>
    </div>
  );
};