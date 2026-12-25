// src/features/streak/api.ts
import { api } from "@/lib/api/client";

export interface StreakData {
  currentStreak: number;
  maxStreak: number;
  questionsToday: number;
  lastActiveDate: string;
}

export interface StreakApiResponse {
  message: string;
  data: StreakData;
  success: boolean;
}

export const fetchStreakData = async (): Promise<StreakApiResponse> => {
  return api.get<StreakApiResponse>("/analytics/streak");
};