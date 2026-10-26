// src/features/analytics/api.ts
import { api } from "@/lib/api/client";
import { AnalyticsDataPayload } from "@/store/useAnalyticsStore";

export interface AnalyticsApiResponse {
  message: string;
  data: AnalyticsDataPayload;
  success: boolean;
}

// ==========================================
// API CALLS
// ==========================================

export const fetchAnalyticsData = async (): Promise<AnalyticsApiResponse> => {
  console.info("[API: Analytics] Querying overall student performance timelines...");
  return api.get<AnalyticsApiResponse>("/analytics/analyticsWindow");
};