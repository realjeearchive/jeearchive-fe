// src/features/chapterWise/api.ts
import { api } from "@/lib/api/client";

export interface ChapterStats {
  totalQuestions: number;
  totalMainQuestions: number;
  totalAdvancedQuestions: number;
  uniqueSolvedMainQuestions: number;
  uniqueSolvedAdvancedQuestions: number;
  totalUniqueSolved: number;
}

export interface QuestionOption {
  id?: string;
  questionId?: string;
  optionAtext?: string;
  optionAimage?: string[];
  optionBtext?: string;
  optionBimage?: string[];
  optionCtext?: string;
  optionCimage?: string[];
  optionDtext?: string;
  optionDimage?: string[];
}

export interface QuestionSolution {
  id?: string;
  questionId?: string;
  text?: string;
  videoUrl?: string | null;
  image?: string[];
}

export interface PaperInfo {
  id?: string;
  year?: number;
  month?: string;
  date?: string;
  shift?: string;
  mode?: string;
  session?: string;
  exam?: { name: string };
}

export interface QuestionListItem {
  id: string;
  subjectId?: string;
  chapterId?: string;
  paperId?: string;
  class?: number;
  content: string; 
  image?: string[];
  type: string;
  questionNumber: number;
  comprehensionContent?: string;
  comprehensionImage?: string[];
  positiveMarks?: number;
  negativeMarks?: number;
  isOutOfSyllabus?: boolean;
  isBonus?: boolean;
  correctAnswer: string[] | string;
  options?: QuestionOption; 
  solution?: QuestionSolution; 
  papers?: PaperInfo; 
  isBookmarked?: boolean;
  attemptStatus: "Successfully attempted" | "Not successfully done" | "Unattempted" | string;
}

export interface ChapterData {
  id: string;
  name: string;
  subjectId: string;
  group: string;
  class: number;
  chapterNumber: number;
  isJeeMain: boolean;
  isJeeAdvanced: boolean;
}

export interface ChapterInfoResponse {
  chapterId?: string;
  chapterName?: string;
  stats: ChapterStats;
  chapterData?: ChapterData; 
  jeeMain: QuestionListItem[];
  jeeAdvanced: QuestionListItem[];
}

export interface ChapterInfoAPIResponse {
  message: string;
  data: ChapterInfoResponse;
}

// ==========================================
// API CALLS
// ==========================================

// 🔥 CORRECTED: Takes the chapterSlug (e.g., "structure-of-atom") and calls the /info endpoint
export async function fetchChapterInfo(chapterSlug: string): Promise<ChapterInfoResponse> {
  console.info(`[API: ChapterWise] Fetching questions for chapter: ${chapterSlug}`);

  const response = await api.get<ChapterInfoAPIResponse>(`/chapterWise/${encodeURIComponent(chapterSlug)}/info`);
  return response.data;
}

export interface ChapterAttempt {
  id: string;
  questionId: string;
  studentId: string;
  questionStatus: string;
  isCorrect: boolean;
  marksObtained: number;
  timeSpent: number;
  userAnswer: string[];
  created_at: string;
  isAnalyzed: boolean;
  isPending: boolean;
}

export interface QuestionAttemptsResponse {
  chapterAttempts: ChapterAttempt[];
  testAttempts: unknown[]; 
}

export interface QuestionAttemptsAPIResponse {
  message: string;
  data: QuestionAttemptsResponse;
}

export async function fetchQuestionAttempts(questionId: string): Promise<QuestionAttemptsResponse> {
  console.info(`[API: ChapterWise] Fetching historical attempts for question: ${questionId}`);

  const response = await api.get<QuestionAttemptsAPIResponse>(`/chapterWise/questions/${questionId}/attempts`);
  return response.data;
}