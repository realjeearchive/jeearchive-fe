// src/features/dashboard/api.ts
import { DashboardDataPayload } from "@/store/useDashboardStore";
import { api } from "@/lib/api/client";

export interface ApiResponse {
  message: string;
  data: DashboardDataPayload;
  success: boolean;
}

export const fetchDashboardData = async (): Promise<ApiResponse> => {
  console.info("[API: Dashboard] Requesting student aggregate performance metrics...");
  return api.get<ApiResponse>("/analytics/dashboard");
};