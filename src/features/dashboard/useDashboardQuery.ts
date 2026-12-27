"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchDashboardData } from "./api";
import { refetchWhileScoring } from "@/lib/scoringRefetch";
import type { DashboardDataPayload } from "@/store/useDashboardStore";

export const DASHBOARD_QUERY_KEY = ["dashboard"] as const;

export function useDashboardQuery() {
  return useQuery<DashboardDataPayload>({
    queryKey: DASHBOARD_QUERY_KEY,
    queryFn: async () => {
      const res = await fetchDashboardData();
      return res.data;
    },
    // A just-submitted test appears once the worker has scored it.
    refetchInterval: () => refetchWhileScoring(),
    // Coming back to a tab left open (e.g. after a test or practice in
    // another tab) refreshes it, if the copy is over a minute old.
    refetchOnWindowFocus: true,
  });
}

export function isNewDashboardUser(report: DashboardDataPayload | null | undefined): boolean {
  if (!report) return true;
  const testCount = report.totalUniqueMockTests || 0;
  const practiceCount = report.uniqueQuestionsAttempted?.total || 0;
  return testCount === 0 && practiceCount === 0;
}
