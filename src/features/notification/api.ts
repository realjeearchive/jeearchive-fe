// src/features/notification/api.ts
import { api } from "@/lib/api/client";

// The raw structure coming from your backend (as seen in Postman)
export interface RawNotificationItem {
  id: string;
  subject: string;
  content: string;
  studentId: string;
  created_at: string;
  sendingMedium: string[];
  from: string;
  to: string;
  type: string;
}

export interface NotificationListResponse {
  success: boolean;
  data: RawNotificationItem[];
  message?: string;
}

export const fetchMyNotifications = async (): Promise<NotificationListResponse> => {
  return api.get<NotificationListResponse>("/notification/getNotification");
};