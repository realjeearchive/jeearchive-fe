import { describe, it, expect, beforeEach } from "vitest";
import { queryClient } from "@/lib/queryClient";
import { markStaleAfterPracticeAnswer, markStaleAfterTestSubmit } from "@/lib/staleAfterSubmit";
import { refetchWhileScoring } from "@/lib/scoringRefetch";
import { STREAK_QUERY_KEY } from "@/features/streak/useStreakQuery";
import { DASHBOARD_QUERY_KEY } from "@/features/dashboard/useDashboardQuery";
import { ANALYTICS_QUERY_KEY } from "@/features/analytics/useAnalyticsQuery";
import { paperAttemptsQueryKey } from "@/features/tests/usePaperAttemptsQuery";

const isStale = (key: readonly unknown[]) => queryClient.getQueryState(key)?.isInvalidated === true;

describe("query client defaults", () => {
  it("leaves retries to the API client and does not refetch on window focus", () => {
    const defaults = queryClient.getDefaultOptions().queries;
    expect(defaults?.retry).toBe(false);
    expect(defaults?.refetchOnWindowFocus).toBe(false);
  });
});

describe("markStaleAfterPracticeAnswer", () => {
  beforeEach(() => queryClient.clear());

  it("marks the chapter, dashboard and analytics caches stale", async () => {
    queryClient.setQueryData(["chapter", "laws-of-motion"], { x: 0 });
    queryClient.setQueryData(DASHBOARD_QUERY_KEY, { x: 0 });
    queryClient.setQueryData(ANALYTICS_QUERY_KEY, { x: 0 });

    markStaleAfterPracticeAnswer();
    await Promise.resolve();

    expect(isStale(["chapter", "laws-of-motion"])).toBe(true);
    expect(isStale(DASHBOARD_QUERY_KEY)).toBe(true);
    // Weak chapters on the analytics page include practice answers.
    expect(isStale(ANALYTICS_QUERY_KEY)).toBe(true);
  });

  it("marks the streak stale once today's first answer has already been counted", async () => {
    queryClient.setQueryData(STREAK_QUERY_KEY, { currentStreak: 3, maxStreak: 5, questionsToday: 4, lastActiveDate: "" });
    markStaleAfterPracticeAnswer();
    await Promise.resolve();
    expect(isStale(STREAK_QUERY_KEY)).toBe(true);
  });
});

describe("markStaleAfterTestSubmit", () => {
  beforeEach(() => queryClient.clear());

  it("marks analytics, paper lists and streak stale", async () => {
    queryClient.setQueryData(ANALYTICS_QUERY_KEY, {});
    queryClient.setQueryData(paperAttemptsQueryKey("JEE_MAIN", "2025"), []);
    queryClient.setQueryData(STREAK_QUERY_KEY, { currentStreak: 0, maxStreak: 0, questionsToday: 0, lastActiveDate: "" });

    markStaleAfterTestSubmit();
    await Promise.resolve();

    expect(isStale(ANALYTICS_QUERY_KEY)).toBe(true);
    expect(isStale(paperAttemptsQueryKey("JEE_MAIN", "2025"))).toBe(true);
    expect(isStale(STREAK_QUERY_KEY)).toBe(true);
  });

  it("marks the dashboard stale and starts the scoring refetch window", async () => {
    sessionStorage.clear();
    queryClient.setQueryData(DASHBOARD_QUERY_KEY, { x: 0 });
    markStaleAfterTestSubmit();
    await Promise.resolve();

    expect(isStale(DASHBOARD_QUERY_KEY)).toBe(true);
    expect(refetchWhileScoring()).not.toBe(false);
  });
});
