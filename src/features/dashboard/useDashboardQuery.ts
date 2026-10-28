"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchDashboardData } from "./api";
import type { DashboardDataPayload } from "@/store/useDashboardStore";

export const DASHBOARD_QUERY_KEY = ["dashboard"] as const;

export function useDashboardQuery() {
  return useQuery<DashboardDataPayload>({
    queryKey: DASHBOARD_QUERY_KEY,
    queryFn: async () => {
      const res = await fetchDashboardData();
      return res.data;
    },
  });
}

export function isNewDashboardUser(report: DashboardDataPayload | null | undefined): boolean {
  if (!report) return true;
  const testCount = report.totalUniqueMockTests || 0;
  const practiceCount = report.uniqueQuestionsAttempted?.total || 0;
  return testCount === 0 && practiceCount === 0;
}
