"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { fetchSingleTestAnalytics, type SingleTestPayload } from "./singleTestApi";
import { useAnalyticsQuery } from "./useAnalyticsQuery";
import { findTestById } from "@/store/useAnalyticsStore";

export const singleTestQueryKey = (testId: string, createdAt: string | null) =>
  ["singleTest", testId, createdAt] as const;

/**
 * A finished test's analysis never changes, so it's fetched once and cached
 * (keyed per attempt) instead of refetched on every visit. The attempt's
 * createdAt comes from the `?t=` link param when present (no waiting on the
 * analytics window, PERF-010), otherwise from the analytics window.
 * Must render under a Suspense boundary (uses useSearchParams).
 */
export function useSingleTestQuery(testId: string) {
  const createdAtParam = useSearchParams().get("t");
  const { data: rawAnalytics, isLoading: isAnalyticsLoading, isError: isAnalyticsError } = useAnalyticsQuery();

  const testDetail = createdAtParam ? null : findTestById(rawAnalytics ?? null, testId);
  const createdAt = createdAtParam ?? testDetail?.created_at ?? null;

  const query = useQuery<SingleTestPayload>({
    queryKey: singleTestQueryKey(testId, createdAt),
    queryFn: async () => {
      let res;
      try {
        res = await fetchSingleTestAnalytics(testId, createdAt as string);
      } catch {
        throw new Error("Connection drop. Please check your internet and refresh.");
      }
      if (!res.success || !res.data) throw new Error("Couldn't load your test results. Please try again.");
      return res.data;
    },
    enabled: !!testId && !!createdAt,
    staleTime: Infinity,
  });

  return {
    ...query,
    createdAt,
    hasCreatedAtParam: !!createdAtParam,
    /** Still waiting on the analytics window to find this attempt's createdAt. */
    isResolvingAttempt: !createdAtParam && isAnalyticsLoading,
    /** The analytics window loaded but doesn't contain this test. */
    isAttemptNotFound: !createdAtParam && !!rawAnalytics && !testDetail,
    isAnalyticsError: !createdAtParam && isAnalyticsError,
  };
}
