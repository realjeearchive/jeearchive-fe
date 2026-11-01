"use client";

import React, { useMemo } from "react";
import { ResponsivePie } from "@nivo/pie";
import { AnalyticsCard } from "../../AnalyticsCard/AnalyticsCard";
import { analyticsChartTheme } from "../../Shared/chartTheme";
import { FiLock } from "react-icons/fi";
import styles from "./EfficiencyMatrix.module.css";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

interface QuestionTypeEfficiency {
  type: string;
  accuracy: number;
  color: string;
}

interface EfficiencyData {
  questionTypes: QuestionTypeEfficiency[];
  leakage: number;
  momentum: number;
}

interface EfficiencyMatrixProps {
  data: EfficiencyData;
}

const getShortLabel = (type: string): string => {
  const map: Record<string, string> = {
    "Single Correct": "MCQ",
    "Multiple Correct": "Multi MCQ",
    Numerical: "Numerical",
    Integer: "Numerical",
    "Comprehension SCQ": "Comp MCQ",
    "Comprehension MCQ": "Comp Multi",
    "Comprehension Num": "Comp Num",
  };
  return map[type] || type;
};

const DUMMY_TYPES: QuestionTypeEfficiency[] = [
  { type: "Single Correct", accuracy: 80, color: "#3B82F6" },
  { type: "Multiple Correct", accuracy: 60, color: "#10B981" },
  { type: "Numerical", accuracy: 45, color: "#F59E0B" },
];

export const EfficiencyMatrix: React.FC<EfficiencyMatrixProps> = ({ data }) => {
  const reducedMotion = usePrefersReducedMotion();
  const isZero = useMemo(() => {
    return data.questionTypes.every((qt) => qt.accuracy === 0);
  }, [data.questionTypes]);

  const activeTypes = useMemo(() => {
    return data.questionTypes.filter((qt) => qt.accuracy > 0);
  }, [data.questionTypes]);

  const hasData = !isZero && activeTypes.length > 0;

  const typesToRender = hasData ? activeTypes : DUMMY_TYPES;
  const pieData = typesToRender.map((qt) => ({
    id: getShortLabel(qt.type),
    label: getShortLabel(qt.type),
    value: qt.accuracy,
    color: qt.color,
  }));

  return (
    <AnalyticsCard title="Format Efficiency" subtitle="Accuracy by question type">
      <div className={styles.container}>
        <div className={!hasData ? styles.blurredChart : styles.fullChart}>
          <div
            className={styles.chartArea}
            role="img"
            aria-label={`Accuracy by question type: ${pieData.map((d) => `${d.label} ${d.value}%`).join(", ")}`}
          >
            <ResponsivePie
              data={pieData}
              theme={analyticsChartTheme}
              margin={{ top: 10, right: 10, bottom: 40, left: 10 }}
              innerRadius={0.35}
              padAngle={1.5}
              cornerRadius={4}
              colors={({ data: d }) => d.color}
              enableArcLinkLabels={false}
              arcLabelsSkipAngle={20}
              arcLabel={(d) => `${d.value}%`}
              arcLabelsTextColor="#ffffff"
              legends={[{ anchor: "bottom", direction: "row", translateY: 30, itemWidth: 70, itemHeight: 12, symbolSize: 8, itemTextColor: "rgba(255,255,255,0.5)" }]}
              animate={!reducedMotion}
              tooltip={({ datum }) => (
                <div className={styles.tooltip}>
                  <strong>{datum.label}</strong>
                  <br />
                  Accuracy: {datum.value}%
                </div>
              )}
            />
          </div>
        </div>
        {!hasData && (
          <div className={styles.emptyOverlay}>
            <div className={styles.emptyIconBox} aria-hidden="true">
              <FiLock size={22} />
            </div>
            <span className={styles.emptyTitle}>Efficiency Locked</span>
            <span className={styles.emptySub}>Solve questions to view format efficiency</span>
          </div>
        )}
      </div>
    </AnalyticsCard>
  );
};
