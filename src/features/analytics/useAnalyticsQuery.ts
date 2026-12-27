"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchAnalyticsData } from "./api";
import { refetchWhileScoring } from "@/lib/scoringRefetch";
import type { AnalyticsDataPayload } from "@/store/useAnalyticsStore";

export const ANALYTICS_QUERY_KEY = ["analytics"] as const;

export function useAnalyticsQuery() {
  return useQuery<AnalyticsDataPayload>({
    queryKey: ANALYTICS_QUERY_KEY,
    queryFn: async () => {
      const res = await fetchAnalyticsData();
      return res.data;
    },
    // A just-submitted test appears once the worker has scored it.
    refetchInterval: () => refetchWhileScoring(),
    // Coming back to a tab left open (e.g. after a test or practice in
    // another tab) refreshes it, if the copy is over a minute old.
    refetchOnWindowFocus: true,
  });
}

export function isNewAnalyticsUser(report: AnalyticsDataPayload | null | undefined): boolean {
  return !report || !report.overall?.allTests || report.overall.allTests.length === 0;
}
