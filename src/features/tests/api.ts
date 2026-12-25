// src/features/tests/api.ts
import { api } from "@/lib/api/client";
import { normalizeQuestionType, firstImage, buildOptions } from "@/features/questions/normalize";

import {
  PaperApiResponse,
  TestQuestion,
  BackendQuestion,
  TestOption,
  LastTestStatusResponse,
  CreateTestResponse,
  SessionDataResponse,
  UpdateTestStatusPayload,
} from "./types";
import { negativeMarkSize } from "@/utils/marks";

// --- NEW TYPES FOR BULK ATTEMPT STATUS ---

export interface TestAttemptDetail {
  testId: string;
  status: "IN_PROGRESS" | "COMPLETED" | "PAUSED";
  isAnalyzed: boolean;
  createdAt: string;
  timeLeft: number;
}
export interface PaperAttemptDetail {
  paperId: string;
  examName: string;
  year: number;
  month: string;
  day: string;
  date: string;
  shift: string;
  mode: string;
  session?: string; // 🔥 NEW: Added session to extract 'Session_1', 'Session_2', etc.
  totalMarks: number;
  totalDuration: number;
  totalQuestions: number;
  attemptStatus: string;
  totalAttempts: number;
  latestAttempt?: TestAttemptDetail | null; 
  allAttempts?: TestAttemptDetail[];
}

export interface PaperAttemptsResponse {
  message: string;
  data: PaperAttemptDetail[];
  success: boolean;
}

// ==========================================
// API CALLS
// ==========================================

export async function fetchPapersByYear(params: {
  year: string;
  accessToken: string;
  examName?: 'JEE_MAIN' | 'JEE_ADVANCED';
}) {
  console.info(`[API: Test] Fetching paper list for ${params.examName || 'JEE_MAIN'} ${params.year}`);
  return api.get<PaperApiResponse>(`/paper/get?year=${params.year}&examName=${params.examName || 'JEE_MAIN'}`);
}

export async function fetchPaperAttemptsDetails(examName: string, year: string) {
  console.info(`[API: Test] Fetching bulk attempt details for ${examName} ${year}`);
  return api.get<PaperAttemptsResponse>(`/testStatus/paperAttemptsDetails?examName=${examName}&year=${year}`);
}

export async function fetchLastTestStatus(paperId: string) {
  console.info(`[API: Test] Fetching last test status for paper: ${paperId}`);
  return api.get<LastTestStatusResponse>(`/testStatus/lastTestDetails?paperId=${paperId}`);
}

export async function createTestSession(paperId: string) {
  console.info(`[API: Test] Creating new test session for paper: ${paperId}`);
  return api.post<CreateTestResponse>(`/testStatus/create`, { paperId });
}

export async function fetchTestSession(testStatusId: string) {
  console.info(`[API: Test] Fetching session data for session: ${testStatusId}`);
  return api.get<SessionDataResponse>(`/testStatus/getPaper?testStatusId=${testStatusId}`);
}

export async function updateTestSession(payload: UpdateTestStatusPayload) {
  // Silent log here because this fires every 2 minutes (handled in testEngineStore.ts)
  return api.post<{ success: boolean; message: string }>(`/testStatus/update`, payload, { keepalive: true });
}

export async function submitTestSession(payload: UpdateTestStatusPayload) {
  console.info(`[API: Test] Submitting final test evaluation for session: ${payload.testId}`);
  return api.post<{ success: boolean; message: string }>(`/testStatus/submitTest`, payload);
}

// ==========================================
// MAPPERS
// ==========================================

export function mapSingleQuestion(q: BackendQuestion, globalIndex: number, sectionId: string, localIndex: number): TestQuestion {
  const { kind: baseKind, isComprehension } = normalizeQuestionType(q.type);
  // Preserve existing behaviour: only a comprehension *single-correct* question
  // gets the "comprehension" kind; comprehension multi/numerical keep their
  // own kind (nothing branches on kind === "comprehension" for rendering -
  // options visibility is driven by kind !== "numerical" - so this only
  // affects labels, and changing it isn't part of this fix).
  const kind: TestQuestion['kind'] = isComprehension && baseKind === 'single' ? 'comprehension' : baseKind;

  const imgArray = Array.isArray(q.image) ? q.image : (q.image ? [q.image] : []);

  // NTA always shows 4 options (A-D), even when one is empty, so this keeps
  // producing all 4 instead of buildOptions' "only if text or image" filter.
  const normalizedOptions = kind !== 'numerical' ? buildOptions(q.options) : [];
  const optionsList: TestOption[] = kind === 'numerical' ? [] : (['A', 'B', 'C', 'D'] as const).map((lbl) => {
    const match = normalizedOptions.find((o) => o.id === lbl);
    return { id: lbl, label: lbl, text: match?.text ?? '', imageUrl: match?.imageUrl ?? null };
  });

  return {
    id: q.id,
    index: localIndex,
    globalQuestionNumber: q.questionNumber || globalIndex,
    localQuestionNumber: localIndex,
    kind: kind,
    contentText: q.content || "",
    comprehensionContent: q.comprehensionContent || null,
    images: imgArray,
    contentImageUrl: firstImage(q.image),
    options: optionsList,
    correctMarks: q.positiveMarks || 4,
    // Kept negative here (the marks bar prints it as is); 0 is a real value.
    negativeMarks: q.negativeMarks != null ? -negativeMarkSize(q.negativeMarks) : (kind === 'numerical' ? 0 : -1),
    sectionId: sectionId
  };
}