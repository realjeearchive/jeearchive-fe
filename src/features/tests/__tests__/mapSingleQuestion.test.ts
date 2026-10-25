import { describe, expect, it } from "vitest";
import { mapSingleQuestion } from "../api";
import type { BackendQuestion } from "../types";

const baseQuestion: BackendQuestion = {
  id: "q1",
  questionNumber: 1,
  content: "Content",
  subject: "Physics",
  type: "SingleCorrect",
  positiveMarks: 4,
  negativeMarks: -1,
};

describe("mapSingleQuestion", () => {
  it.each([
    ["SingleCorrect", "single"],
    ["MultiCorrect", "multi"],
    ["Integer", "numerical"],
    ["ComprehensionSingleCorrect", "comprehension"],
  ] as const)("maps backend type %s to kind %s", (type, expectedKind) => {
    const result = mapSingleQuestion({ ...baseQuestion, type }, 1, "sec-0", 1);
    expect(result.kind).toBe(expectedKind);
  });
});
