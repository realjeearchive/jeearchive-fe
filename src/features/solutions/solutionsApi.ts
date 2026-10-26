// src/features/solutions/solutionsApi.ts
import { api } from "@/lib/api/client";

// --- STRICT TYPES FOR SOLUTION PAYLOAD ---

export interface SolutionSession {
  testId: string;
  timeLeft: number;
  activeSection: string;
  activeQuestionId: string;
  status: string;
  startTime: string;
}

export interface SolutionPaper {
  id: string;
  examId: string;
  year: number;
  mode: string;
  month?: string;
  day?: string;
  date?: string;
  shift?: string;
  totalMarks: number;
  totalDuration: number;
  totalQuestions: number;
  exam: {
    name: string;
  };
}

export interface SolutionOption {
  id: string;
  questionId: string;
  optionAtext?: string;
  optionBtext?: string;
  optionCtext?: string;
  optionDtext?: string;
  optionAimage?: string[];
  optionBimage?: string[];
  optionCimage?: string[];
  optionDimage?: string[];
}

export interface SolutionExplanation {
  id: string;
  questionId: string;
  text: string;
  videoUrl?: string | null;
  image?: string[];
}

export interface AttemptStatus {
  userAnswer: string[];
  isVisited: boolean;
  markedForReview: boolean;
  timeSpent: number;
  status: "answered" | "notAnswered" | "visited" | "unattempted" | string;
}

export interface SolutionQuestion {
  id: string;
  class: number;
  content: string;
  type: string;
  questionNumber: number;
  comprehensionContent: string;
  image?: string[];
  comprehensionImage?: string[];
  positiveMarks: number;
  negativeMarks: number;
  isOutOfSyllabus: boolean;
  isBonus: boolean;
  correctAnswer: string[];
  options?: SolutionOption;
  solution?: SolutionExplanation;
  subject: string;
  chapter: string;
  isJeeMain: boolean;
  isJeeAdvanced: boolean;
  attemptStatus: AttemptStatus;
}

// The backend groups questions by Type inside the Subject
export interface SubjectGroup {
  SingleCorrect?: SolutionQuestion[];
  MultiCorrect?: SolutionQuestion[];
  Integer?: SolutionQuestion[];
  ComprehensionSingleCorrect?: SolutionQuestion[];
  ComprehensionMultiCorrect?: SolutionQuestion[];
  ComprehensionInteger?: SolutionQuestion[];
}

export interface SolutionDataPayload {
  session: SolutionSession;
  paper: SolutionPaper;
  Physics?: SubjectGroup;
  Chemistry?: SubjectGroup;
  Mathematics?: SubjectGroup;
}

export interface SolutionApiResponse {
  message: string;
  data: SolutionDataPayload;
  success: boolean;
}

// ==========================================
// API CALL
// ==========================================

export const fetchTestSolutionData = async (testStatusId: string): Promise<SolutionApiResponse> => {
  console.info(`[API: Solutions] Fetching deep solution data for session: ${testStatusId}`);
  return api.get<SolutionApiResponse>(`/testStatus/getPaper?testStatusId=${testStatusId}`);
};