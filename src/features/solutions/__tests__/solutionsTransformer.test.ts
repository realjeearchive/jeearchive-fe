import { describe, it, expect } from "vitest";
import { transformSolutionData } from "../solutionsTransformer";
import type { SolutionDataPayload, SolutionQuestion } from "../solutionsApi";

const makeQuestion = (overrides: Partial<SolutionQuestion> = {}): SolutionQuestion => ({
  id: "q1",
  class: 12,
  content: "What is 2+2?",
  type: "SingleCorrect",
  questionNumber: 1,
  comprehensionContent: "",
  positiveMarks: 4,
  negativeMarks: 1,
  isOutOfSyllabus: false,
  isBonus: false,
  correctAnswer: ["A"],
  options: { id: "o1", questionId: "q1", optionAtext: "4", optionBtext: "5" },
  solution: { id: "s1", questionId: "q1", text: "Because 2+2=4" },
  subject: "Mathematics",
  chapter: "Arithmetic",
  isJeeMain: true,
  isJeeAdvanced: false,
  attemptStatus: { userAnswer: ["A"], isVisited: true, markedForReview: false, timeSpent: 42, status: "answered" },
  ...overrides,
});

const makePayload = (questions: SolutionQuestion[]): SolutionDataPayload => ({
  session: {} as never,
  paper: {
    id: "p1",
    examId: "e1",
    year: 2025,
    mode: "online",
    date: "24",
    month: "Jan",
    shift: "Shift 1",
    totalMarks: 300,
    totalDuration: 180,
    totalQuestions: 75,
    exam: { name: "JEE_MAIN" },
  },
  Mathematics: {
    SingleCorrect: questions,
  },
});

describe("transformSolutionData", () => {
  it("returns null when data or paper is missing", () => {
    expect(transformSolutionData(null)).toBeNull();
    expect(transformSolutionData({ session: {} } as never)).toBeNull();
  });

  it("builds a readable test title from exam/year/date/month/shift", () => {
    const result = transformSolutionData(makePayload([makeQuestion()]));
    expect(result?.name).toBe("JEE Main 2025 24 Jan (Shift 1)");
  });

  it("marks status correct when the sorted user answer matches the sorted correct answer", () => {
    const result = transformSolutionData(makePayload([makeQuestion({ correctAnswer: ["B", "A"], attemptStatus: { userAnswer: ["A", "B"], isVisited: true, markedForReview: false, timeSpent: 10, status: "answered" } })]));
    expect(result?.questions[0].status).toBe("correct");
  });

  it("marks status incorrect when answered but the answer doesn't match", () => {
    const result = transformSolutionData(makePayload([makeQuestion({ correctAnswer: ["A"], attemptStatus: { userAnswer: ["B"], isVisited: true, markedForReview: false, timeSpent: 10, status: "answered" } })]));
    expect(result?.questions[0].status).toBe("incorrect");
  });

  it("marks status unattempted when the question wasn't answered", () => {
    const result = transformSolutionData(makePayload([makeQuestion({ attemptStatus: { userAnswer: [], isVisited: true, markedForReview: false, timeSpent: 0, status: "notAnswered" } })]));
    expect(result?.questions[0].status).toBe("unattempted");
    expect(result?.questions[0].userAnswer).toBeNull();
  });

  it("sorts flattened questions by question number across subjects/sections", () => {
    const result = transformSolutionData(
      makePayload([makeQuestion({ id: "q2", questionNumber: 2 }), makeQuestion({ id: "q1", questionNumber: 1 })])
    );
    expect(result?.questions.map((q) => q.id)).toEqual(["q1", "q2"]);
  });

  it("falls back to a default solution and chapter when missing", () => {
    const result = transformSolutionData(makePayload([makeQuestion({ solution: undefined, chapter: "" })]));
    expect(result?.questions[0].solution).toBe("<p>Detailed solution not available.</p>");
    expect(result?.questions[0].chapter).toBe("Mixed Concepts");
  });

  it("formats user time spent", () => {
    const result = transformSolutionData(makePayload([makeQuestion({ attemptStatus: { userAnswer: ["A"], isVisited: true, markedForReview: false, timeSpent: 125, status: "answered" } })]));
    expect(result?.questions[0].stats.userTime).toBe("2m 5s");
  });
});
