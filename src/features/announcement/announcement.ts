import { api } from "@/lib/api/client";

export interface BackendBannerData {
  id: number;
  isbanner: boolean;
  reason: string;
  startTime: string;
  endTime: string;
  type: string;
}

export interface BannerResponse {
  status: string;
  data: BackendBannerData;
  success?: boolean;
}

// ==========================================
// API CALLS
// ==========================================

export const fetchBannerData = async (): Promise<BackendBannerData | null> => {
  try {
    console.info("[API: Announcement] Fetching banner data...");

    const response = await api.get<BannerResponse>("/banner/get");
    return response.data || null;

  } catch (error) {
    console.error("[API: Announcement] Banner fetch error:", error);
    return null;
  }
};