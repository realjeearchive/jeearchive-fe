import { describe, it, expect } from "vitest";
import { transformAnalyticsData } from "../analyticsTransformer";
import type { AnalyticsDataPayload, TestReport } from "@/store/useAnalyticsStore";

const makeTestReport = (overrides: Partial<TestReport> = {}): TestReport => ({
  totalTests: 5,
  totalAttempts: 100,
  overall: { avgScore: 150, avgPercentage: 50, avgAccuracy: 62.345, avgTimePerQuestion: 45.678 },
  subjects: {
    math: { avgScore: 40, avgMaxScore: 100, avgAccuracy: 55, avgPercentage: 40, avgCorrect: 8, avgWrong: 3, avgTimeTaken: 500, avgTimePerQuestion: 30 },
    physics: { avgScore: 60, avgMaxScore: 100, avgAccuracy: 70, avgPercentage: 60, avgCorrect: 10, avgWrong: 2, avgTimeTaken: 500, avgTimePerQuestion: 25 },
    chemistry: { avgScore: 50, avgMaxScore: 100, avgAccuracy: 65, avgPercentage: 50, avgCorrect: 9, avgWrong: 2, avgTimeTaken: 500, avgTimePerQuestion: 28 },
  },
  questionTypes: {
    SingleCorrect: { avgScore: 10, avgAccuracy: 80, avgCorrect: 8, avgWrong: 2 },
  },
  improvement: {
    overall: { accuracyChange: 5, scoreChange: 12.4, avgTimePerQuestionChange: -2 },
    subjects: {
      math: { accuracyChange: 0, scoreChange: 0, avgTimePerQuestionChange: 0 } as never,
      physics: { accuracyChange: 0, scoreChange: 0, avgTimePerQuestionChange: 0 } as never,
      chemistry: { accuracyChange: 0, scoreChange: 0, avgTimePerQuestionChange: 0 } as never,
    },
  },
  testMarksList: [
    { testId: "t1", examName: "JEE_MAIN", createdAt: "2026-01-02T00:00:00Z", marks: 150, maxMarks: 300, accuracy: 60, percentage: 50 },
    { testId: "t2", examName: "JEE_MAIN", createdAt: "2026-01-01T00:00:00Z", marks: 120, maxMarks: 300, accuracy: 50, percentage: 40 },
  ],
  ...overrides,
});

const makePayload = (overrides: Partial<TestReport> = {}): AnalyticsDataPayload => ({
  studentId: "s1",
  generatedAt: "2026-01-01T00:00:00Z",
  totalUniqueMockTests: 5,
  overall: {
    practiceAnalytics: {} as never,
    testReports: { last3: makeTestReport(overrides), last5: makeTestReport(overrides), all: makeTestReport(overrides) },
    weakChapters: {
      Mathematics: [{ chapterId: "c1", chapterName: "Calculus", percentage: 30, accuracy: 30, totalAttempts: 10, totalMarks: 10, totalMax: 60 }],
      Physics: [],
      Chemistry: [],
    },
    allTests: [
      { id: "t1", created_at: "2026-01-02T00:00:00Z", source: "mock", exam: "JEE_MAIN", paperMeta: { year: 2025, date: "24", month: "Jan", shift: "Shift 1" } as never, math: {} as never, physics: {} as never, chemistry: {} as never, overAllAnalytics: {} as never, questionWise: {}, totalDuration: 180 },
    ],
  },
  jeeMain: { practiceAnalytics: {} as never, testReports: { last3: null, last5: null, all: null } as never, weakChapters: { Mathematics: [], Physics: [], Chemistry: [] }, allTests: [] },
  jeeAdvanced: { practiceAnalytics: {} as never, testReports: { last3: null, last5: null, all: null } as never, weakChapters: { Mathematics: [], Physics: [], Chemistry: [] }, allTests: [] },
});

describe("transformAnalyticsData", () => {
  it("returns null when data is null", () => {
    expect(transformAnalyticsData(null, "Last 5 Tests", "Overall")).toBeNull();
  });

  it("returns null when the exam has no test report for that time range", () => {
    const payload = makePayload();
    expect(transformAnalyticsData(payload, "Last 5 Tests", "JEE Main")).toBeNull();
  });

  it("rounds global stats and picks the right time range", () => {
    const payload = makePayload();
    const result = transformAnalyticsData(payload, "Last 3 Tests", "Overall");
    expect(result?.global).toEqual({ testsTaken: 5, avgScore: 150, accuracy: 62.3, avgTime: 45.7 });
  });

  it("reverses test marks into an oldest-first graph", () => {
    const payload = makePayload();
    const result = transformAnalyticsData(payload, "Last 5 Tests", "Overall");
    expect(result?.graph).toEqual([
      { x: "T1", y: 120 },
      { x: "T2", y: 150 },
    ]);
  });

  it("builds per-subject radar and deep-dive entries", () => {
    const payload = makePayload();
    const result = transformAnalyticsData(payload, "Last 5 Tests", "Overall");
    expect(result?.radar).toEqual([
      { subject: "Mathematics", Accuracy: 55 },
      { subject: "Physics", Accuracy: 70 },
      { subject: "Chemistry", Accuracy: 65 },
    ]);
    expect(result?.deepDive.find((d) => d.subject === "Physics")).toEqual({
      subject: "Physics",
      avgScore: 60,
      accuracy: 70,
      negatives: 2,
      avgTime: 25,
    });
  });

  it("computes efficiency from question types, with readable labels and momentum", () => {
    const payload = makePayload();
    const result = transformAnalyticsData(payload, "Last 5 Tests", "Overall");
    expect(result?.efficiency.questionTypes).toEqual([
      { type: "Single Correct", accuracy: 80, color: "#F59E0B" },
    ]);
    expect(result?.efficiency.leakage).toBe(2);
    expect(result?.efficiency.momentum).toBe(12);
  });

  it("falls back to default question types when none have data", () => {
    const payload = makePayload({ questionTypes: {} });
    const result = transformAnalyticsData(payload, "Last 5 Tests", "Overall");
    expect(result?.efficiency.questionTypes).toEqual([
      { type: "Single Correct", accuracy: 0, color: "#F59E0B" },
      { type: "Numerical", accuracy: 0, color: "#3B82F6" },
    ]);
  });

  it("flattens weak chapters and tags high-weightage ones", () => {
    const payload = makePayload();
    const result = transformAnalyticsData(payload, "Last 5 Tests", "Overall");
    expect(result?.weakness).toEqual([
      { chapter: "Calculus", subject: "Mathematics", accuracy: 30, totalMax: 60, weightage: "High" },
    ]);
  });

  it("formats recent test titles from paper meta, matched by test id", () => {
    const payload = makePayload();
    const result = transformAnalyticsData(payload, "Last 5 Tests", "Overall");
    const t1 = result?.recentTests.find((t) => t.id === "t1");
    const t2 = result?.recentTests.find((t) => t.id === "t2");
    expect(t1?.title).toBe("JEE Main 2025 24 Jan (Shift 1)");
    expect(t2?.title).toBe("JEE Main Mock Test");
  });
});
