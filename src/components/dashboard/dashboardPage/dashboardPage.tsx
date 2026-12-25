"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import styles from "./dashboardPage.module.css";

import DashboardHeader, {
  ExamFilter,
} from "@/components/dashboard/DashboardHeader/DashboardHeader";
import KpiCard from "@/components/dashboard/KpiCard/KpiCard";
import PyqProgressCard from "@/components/dashboard/PyqProgressCard/PyqProgressCard";

const ChartSkeleton = ({ height }: { height: number }) => (
  <div style={{ height, borderRadius: 12, background: "var(--bg-surface)" }} aria-hidden="true" />
);
const ScoreGrowthChart = dynamic(() => import("@/components/dashboard/ScoreGrowthChart/ScoreGrowthChart"), {
  ssr: false,
  loading: () => <ChartSkeleton height={250} />,
});
const SubjectScoreChart = dynamic(() => import("@/components/dashboard/SubjectScoreChart/SubjectScoreChart"), {
  ssr: false,
  loading: () => <ChartSkeleton height={280} />,
});
const SubjectBalanceRadar = dynamic(() => import("@/components/dashboard/SubjectBalanceRadar/SubjectBalanceRadar"), {
  ssr: false,
  loading: () => <ChartSkeleton height={280} />,
});
const QuestionTypeBar = dynamic(() => import("@/components/dashboard/QuestionTypeBar/QuestionsTypeBar"), {
  ssr: false,
  loading: () => <ChartSkeleton height={280} />,
});

import WelcomeBanner from "@/components/dashboard/WelcomeBanner/WelcomeBanner";
import { Loader } from "@/components/ui/loader";

import { RateLimitModal } from "@/components/ui/RateLimitModal/RateLimitModal";
import { useRateLimitStore } from "@/store/useRateLimitStore";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

import { useDashboardQuery, isNewDashboardUser } from "@/features/dashboard/useDashboardQuery";
import { transformDashboardData } from "@/features/dashboard/dashboardTransformer";

export default function DashboardPage() {
  const [viewMode, setViewMode] = useState<"test" | "chapter">("test");
  const [examFilter, setExamFilter] = useState<ExamFilter>("overall");

  const { data: rawReport, isPending, isError } = useDashboardQuery();
  const isRateLimited = useRateLimitStore((s) => s.isRateLimited);

  if (isPending && !isRateLimited) {
    return (
      <section className={styles.loaderContainer} aria-label="Loading dashboard">
        <Loader label="Analyzing your performance..." />
      </section>
    );
  }

  if (isError && !isRateLimited) {
    return (
      <section
        className={styles.errorContainer}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "50vh",
          gap: "16px",
        }}
        aria-label="Dashboard error"
      >
        <FiAlertTriangle size={32} color="#ef4444" aria-hidden="true" />
        <div
          style={{
            color: "var(--text-primary)",
            fontSize: "16px",
            fontWeight: 500,
          }}
          role="alert"
        >
          Connection drop. Please refresh.
        </div>
        <button
          onClick={() => window.location.reload()}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 16px",
            background: "var(--color-brand-primary)",
            color: "#000",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            fontWeight: 600,
          }}
          aria-label="Refresh dashboard"
        >
          <FiRefreshCw size={14} aria-hidden="true" /> Try Again
        </button>
      </section>
    );
  }

  const newUser = isNewDashboardUser(rawReport);
  const uiData = transformDashboardData(rawReport ?? null, examFilter);

  return (
    <>
      <RateLimitModal />

      {uiData && (
        <section className={styles.page} aria-label="Dashboard">
          {!newUser && (
            <DashboardHeader
              currentView={viewMode}
              onViewChange={setViewMode}
              examFilter={examFilter}
              onExamFilterChange={setExamFilter}
            />
          )}

          {newUser && (
            <div style={{ marginBottom: "8px" }}>
              <WelcomeBanner />
            </div>
          )}

          <section className={styles.progressRow} aria-label="Subject progress">
            <PyqProgressCard
              label="Physics"
              solved={uiData.progress.phy.solved}
              total={uiData.progress.phy.total}
            />
            <PyqProgressCard
              label="Chemistry"
              solved={uiData.progress.chem.solved}
              total={uiData.progress.chem.total}
            />
            <PyqProgressCard
              label="Mathematics"
              solved={uiData.progress.math.solved}
              total={uiData.progress.math.total}
            />
          </section>

          <section className={styles.kpiRow} aria-label="Key performance indicators">
            {viewMode === "test"
              ? uiData.testKpis.map((kpi, i) => (
                  <KpiCard
                    key={i}
                    label={kpi.label}
                    value={kpi.value}
                    subLabel={kpi.sub}
                    icon={kpi.icon}
                  />
                ))
              : uiData.chapterKpis.map((kpi, i) => (
                  <KpiCard
                    key={i}
                    label={kpi.label}
                    value={kpi.value}
                    subLabel={kpi.sub}
                    icon={kpi.icon}
                  />
                ))}
          </section>

          <>
            {viewMode === "test" ? (
              <>
                <section className={styles.growthSection} aria-label="Score growth chart">
                  <ScoreGrowthChart data={uiData.scoreData} />
                </section>
                <section className={styles.bottomRow} aria-label="Subject Score Breakdown">
                  <div style={{ width: "100%" }}>
                    <SubjectScoreChart data={uiData.subjectScoreTrend} />
                  </div>
                </section>
              </>
            ) : (
              <section className={styles.bottomRow} aria-label="Subject and question type analysis">
                <div className={styles.bottomItem}>
                  <SubjectBalanceRadar data={uiData.radarData} />
                </div>
                <div className={styles.bottomItem}>
                  <QuestionTypeBar data={uiData.typeData} />
                </div>
              </section>
            )}
          </>
        </section>
      )}
    </>
  );
}