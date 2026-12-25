"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchAnalyticsData } from "./api";
import type { AnalyticsDataPayload } from "@/store/useAnalyticsStore";

export const ANALYTICS_QUERY_KEY = ["analytics"] as const;

export function useAnalyticsQuery() {
  return useQuery<AnalyticsDataPayload>({
    queryKey: ANALYTICS_QUERY_KEY,
    queryFn: async () => {
      const res = await fetchAnalyticsData();
      return res.data;
    },
  });
}

export function isNewAnalyticsUser(report: AnalyticsDataPayload | null | undefined): boolean {
  return !report || !report.overall?.allTests || report.overall.allTests.length === 0;
}
