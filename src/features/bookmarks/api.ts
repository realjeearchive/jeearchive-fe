// src/features/bookmarks/api.ts
import { api, ApiError } from "@/lib/api/client";

export interface BookmarkOption {
  id: string;
  questionId: string;
  optionAtext?: string;
  optionBtext?: string;
  optionCtext?: string;
  optionDtext?: string;
  // Needs verification: confirm /bookMarked/get actually returns these
  // (see FRONTEND_AUDIT.md Section 10 note for BUG-007/Step 1.11).
  optionAimage?: string[];
  optionBimage?: string[];
  optionCimage?: string[];
  optionDimage?: string[];
}

export interface BookmarkedQuestion {
  id: string;
  subjectId: string;
  chapterId: string;
  class: number;
  content: string;
  type: string;
  questionNumber: number;
  comprehensionContent: string;
  // Needs verification: confirm /bookMarked/get actually returns these
  // (see FRONTEND_AUDIT.md Section 10 note for BUG-007/Step 1.11).
  image?: string[];
  comprehensionImage?: string[];
  positiveMarks: number;
  negativeMarks: number;
  isOutOfSyllabus: boolean;
  isBonus: boolean;
  correctAnswer: string[];
  options: BookmarkOption;
  solution?: { text: string };
  attemptStatus?: string; 
  subject: string;
  chapter: string;
  exam: string;
  paperTitle: string;
  createdAt: string;
}

export interface BookmarkListResponse {
  message: string;
  data: BookmarkedQuestion[];
  success?: boolean;
}

// ==========================================
// API CALLS
// ==========================================

export const fetchBookmarkedQuestions = async (): Promise<BookmarkedQuestion[]> => {
  console.info("[API: Bookmarks] Fetching saved questions list...");
  const response = await api.get<BookmarkListResponse>("/bookMarked/get");
  return response.data || [];
};

export const removeBookmarkApi = async (questionId: string): Promise<void> => {
  console.info(`[API: Bookmarks] Removing bookmark: ${questionId}`);
  await api.delete<{ message: string; success: boolean }>(
    `/bookMarked/remove?questionId=${encodeURIComponent(questionId)}`
  );
};

export const addBookmarkApi = async (questionId: string): Promise<void> => {
  console.info(`[API: Bookmarks] Adding bookmark: ${questionId}`);
  try {
    await api.post<{ message: string; success: boolean }>("/bookMarked/add", { questionId });
  } catch (err) {
    if (err instanceof ApiError && (err.data as { errors?: string[] } | undefined)?.errors?.includes("Already Added")) {
      return;
    }
    throw err;
  }
};