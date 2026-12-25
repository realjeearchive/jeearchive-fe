import { describe, expect, it } from "vitest";
import { transformSingleTestData } from "../singleTestTransformer";
import type { SingleTestPayload } from "../singleTestApi";

const subjectStub = {
  totalQuestions: 25,
  attempt: 10,
  marks: 40,
  timeTaken: 600,
  positiveMarks: 44,
  paritalMarks: 0,
  negativeMarks: 4,
  correct: 10,
  partial: 0,
  wrong: 0,
  accuracy: 100,
};

const basePayload: SingleTestPayload = {
  exam: "JEE_MAIN",
  math: subjectStub,
  physics: subjectStub,
  chemistry: subjectStub,
  overall: {
    totalQuestions: 75,
    totalAttempted: 30,
    totalCorrect: 30,
    totalPartial: 0,
    overallAccuracy: 100,
    totalTimeTaken: 1800,
    averageTimePerQuestion: 60,
  },
  questionTypes: {},
  chapterWise: [],
  finalVerdict: [],
};

describe("transformSingleTestData", () => {
  it("returns null for null input", () => {
    expect(transformSingleTestData(null)).toBeNull();
  });

  it("falls back to 300 for JEE Main when paperTotalMarks is not given", () => {
    const result = transformSingleTestData(basePayload);
    expect(result?.meta.totalMarks).toBe(300);
    expect(result?.subjects.physics.total).toBe(100);
  });

  it("falls back to 180 for JEE Advanced when paperTotalMarks is not given", () => {
    const result = transformSingleTestData({ ...basePayload, exam: "JEE_ADVANCED" });
    expect(result?.meta.totalMarks).toBe(180);
    expect(result?.subjects.physics.total).toBe(60);
  });

  it("uses the real paper total when paperTotalMarks is provided, overriding the exam-type guess", () => {
    const result = transformSingleTestData(basePayload, 288);
    expect(result?.meta.totalMarks).toBe(288);
    expect(result?.subjects.physics.total).toBe(96);
    expect(result?.subjects.maths.total).toBe(96);
    expect(result?.subjects.chemistry.total).toBe(96);
  });
});
