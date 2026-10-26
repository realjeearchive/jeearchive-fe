// src/features/helpSupport/api.ts

import { api } from "@/lib/api/client";

interface SupportEmailPayload {
  content: string;
  type: "TechnicalGlitch" | "Review"; // 🔥 NEW: Added type based on Postman
}

interface SupportEmailResponse {
  message: string;
  data: string;
  success: boolean;
}

export const sendEmailToSupport = async (payload: SupportEmailPayload): Promise<SupportEmailResponse> => {
  return api.post<SupportEmailResponse>("/notification/sendEmailToSupport", payload);
};