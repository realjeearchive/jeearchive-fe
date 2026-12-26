import { beforeEach, describe, expect, it } from "vitest";
import { noteTestSubmitted, refetchWhileScoring, SCORING_REFETCH_MS } from "@/lib/scoringRefetch";

describe("refetchWhileScoring", () => {
  beforeEach(() => sessionStorage.clear());

  it("is off when no test was submitted", () => {
    expect(refetchWhileScoring()).toBe(false);
  });

  it("refetches during the minute after a submit, then stops", () => {
    noteTestSubmitted(1_000_000);
    expect(refetchWhileScoring(1_000_000 + 5_000)).toBe(SCORING_REFETCH_MS);
    expect(refetchWhileScoring(1_000_000 + 59_000)).toBe(SCORING_REFETCH_MS);
    expect(refetchWhileScoring(1_000_000 + 61_000)).toBe(false);
  });

  it("stays above the API's one-request-per-10-s limit", () => {
    expect(SCORING_REFETCH_MS).toBeGreaterThanOrEqual(10_000);
  });
});
