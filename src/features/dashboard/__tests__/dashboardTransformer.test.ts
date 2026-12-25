import { describe, it, expect } from "vitest";
import { transformDashboardData } from "../dashboardTransformer";
import type { DashboardDataPayload } from "@/store/useDashboardStore";

const basePayload: DashboardDataPayload = {
  studentId: "s1",
  generatedAt: "2026-01-01T00:00:00Z",
  totalUniqueMockTests: 4,
  tests: {
    overall: {
      last5: [
        {
          testId: "t1",
          createdAt: "2026-01-01T00:00:00Z",
          source: "mock",
          paperDetails: { exam: { name: "JEE_MAIN" }, year: 2025, date: "24", month: "Jan", shift: "SHIFT_1" },
          overall: { marks: 120, maxMarks: 300, accuracy: 60, timeTaken: 100 },
          subjects: {
            math: { marks: 40, accuracy: 60, timeTaken: 30 } as never,
            physics: { marks: 40, accuracy: 60, timeTaken: 30 } as never,
            chemistry: { marks: 40, accuracy: 60, timeTaken: 30 } as never,
          },
        },
        {
          testId: "t2",
          createdAt: "2026-01-02T00:00:00Z",
          source: "mock",
          overall: { marks: 150, maxMarks: 300, accuracy: 70, timeTaken: 110 },
        },
      ],
      aggregate: {
        testsIncluded: 2,
        totalMarks: 270,
        totalMaxMarks: 600,
        overallAccuracy: 65,
        overallPercentage: 45,
        avgTimeTaken: 105,
        subjects: [
          { subjectName: "physics", accuracy: 72.3 },
          { subjectName: "chemistry", accuracy: 40 },
        ] as never,
        questionWise: [],
      },
    },
  },
  practice: {
    overall: {
      overall: { totalAttempts: 0, totalTimeSpent: 0, totalMarksEarned: 0, totalMaxPossible: 0, accuracy: 0, avgTimePerQuestion: 0 },
      subjects: [
        { subjectId: "447bd2dc-9a10-4620-81e6-d02b6d3897e2", attempts: 10, timeSpent: 100, marksEarned: 30, maxPossible: 40, accuracy: 75, avgTimePerQuestion: 10 },
      ],
      questionTypes: [
        { questionType: "SingleCorrect", attempts: 5, timeSpent: 50, marksEarned: 15, maxPossible: 20, accuracy: 75, avgTimePerQuestion: 10 },
      ],
    },
  },
  uniqueQuestionsAttempted: {
    total: 30,
    subjectWise: {
      Physics: { uniqueAttempted: 10, totalQuestions: 50 },
      Chemistry: { uniqueAttempted: 5, totalQuestions: 50 },
      Mathematics: { uniqueAttempted: 8, totalQuestions: 50 },
    },
  },
};

describe("transformDashboardData", () => {
  it("returns null when data is null", () => {
    expect(transformDashboardData(null)).toBeNull();
  });

  it("maps subject-wise progress with fallbacks to 0", () => {
    const result = transformDashboardData(basePayload);
    expect(result?.progress).toEqual({
      phy: { solved: 10, total: 50 },
      chem: { solved: 5, total: 50 },
      math: { solved: 8, total: 50 },
    });
  });

  it("falls back to the known PYQ totals when the backend sends no totalQuestions", () => {
    const payload = {
      ...basePayload,
      uniqueQuestionsAttempted: {
        total: 30,
        subjectWise: {
          Physics: { uniqueAttempted: 325 },
          Chemistry: { uniqueAttempted: 237, totalQuestions: 0 },
          Mathematics: { uniqueAttempted: 147 },
        },
      },
    } as unknown as DashboardDataPayload;
    expect(transformDashboardData(payload)?.progress).toEqual({
      phy: { solved: 325, total: 5494 },
      chem: { solved: 237, total: 5491 },
      math: { solved: 147, total: 5499 },
    });
  });

  it("picks the highest-accuracy subject as strongest and capitalizes it", () => {
    const result = transformDashboardData(basePayload);
    const strongest = result?.testKpis.find((k) => k.label === "Strongest Subject");
    expect(strongest?.value).toBe("Physics");
    expect(strongest?.sub).toBe("72.3% accuracy");
  });

  it("falls back to '--' when no subject has positive accuracy", () => {
    const payload: DashboardDataPayload = {
      ...basePayload,
      tests: {
        overall: {
          ...basePayload.tests!.overall!,
          aggregate: { ...basePayload.tests!.overall!.aggregate, subjects: [{ subjectName: "physics", accuracy: 0 }] as never },
        },
      },
    };
    const result = transformDashboardData(payload);
    const strongest = result?.testKpis.find((k) => k.label === "Strongest Subject");
    expect(strongest?.value).toBe("--");
  });

  it("computes practice accuracy and avg time from subject totals, ignoring the backend's own overall", () => {
    const result = transformDashboardData(basePayload);
    const accuracyKpi = result?.chapterKpis.find((k) => k.label === "Practice Accuracy");
    const avgTimeKpi = result?.chapterKpis.find((k) => k.label === "Avg Time");
    expect(accuracyKpi?.value).toBe("75.0%");
    expect(avgTimeKpi?.value).toBe("10s");
  });

  it("shows '--' practice KPIs when there are no attempts", () => {
    const payload: DashboardDataPayload = {
      ...basePayload,
      practice: { overall: { ...basePayload.practice!.overall!, subjects: [] } },
    };
    const result = transformDashboardData(payload);
    expect(result?.chapterKpis.find((k) => k.label === "Practice Accuracy")?.value).toBe("--");
  });

  it("shortens question type labels", () => {
    const result = transformDashboardData(basePayload);
    expect(result?.typeData[0].type).toBe("SCQ");
  });

  it("builds score and subject trend data oldest-first", () => {
    const result = transformDashboardData(basePayload);
    expect(result?.scoreData[0].data.map((d) => d.y)).toEqual([150, 120]);
    expect(result?.subjectScoreTrend.map((t) => t.Physics)).toEqual([0, 40]);
  });

  it("formats a recent test title from exam/year/date/month/shift", () => {
    const result = transformDashboardData(basePayload);
    const item = result?.recentTestItems.find((i) => i.id === "t1");
    expect(item?.title).toBe("JEE Main 2025 24 Jan (SHIFT 1)");
    expect(item?.meta).toContain("Score: 120/300");
  });

  it("falls back to '<Exam> Test' when paper details are missing", () => {
    const result = transformDashboardData(basePayload);
    const item = result?.recentTestItems.find((i) => i.id === "t2");
    expect(item?.title).toBe("Mock Test");
  });
});
