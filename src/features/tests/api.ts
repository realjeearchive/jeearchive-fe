// src/features/tests/api.ts
import { decryptData } from "@/lib/decrypt";
import { authenticatedFetch, ApiError } from "@/features/auth/api";
import { normalizeQuestionType, firstImage, buildOptions } from "@/features/questions/normalize";
// 🚨 NEW: Import the rate limit store
import { useRateLimitStore } from "@/store/useRateLimitStore";

import { 
  PaperApiResponse,
  TestDefinition, 
  TestSection, 
  TestQuestion,
  BackendQuestion, 
  TestOption,
  LastTestStatusResponse,
  CreateTestResponse,
  SessionDataResponse,
  UpdateTestStatusPayload,
} from "./types";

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

// --- RESPONSE HANDLER ---
async function handleJson<T>(res: Response): Promise<T> {
  // 🚨 FIX: Trigger the global modal instead of a generic error
  if (res.status === 429) {
    useRateLimitStore.getState().setRateLimited(true);
    throw new ApiError("Too many requests. Please wait.", 429);
  }

  const data: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    let message = 'Something went wrong.';
    if (data && typeof data === 'object' && 'message' in data) {
      message = String((data as { message: unknown }).message);
    }
    throw new ApiError(message, res.status);
  }

  if (data && typeof data === 'object' && 'data' in data) {
    const wrapper = data as Record<string, unknown>;
    if (wrapper.data && typeof wrapper.data === 'object' && !Array.isArray(wrapper.data)) {
        return { ...wrapper, ...(wrapper.data as object) } as T;
    }
  }

  return data as T;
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
  const res = await authenticatedFetch(
    `/paper/get?year=${params.year}&examName=${params.examName || 'JEE_MAIN'}`, 
    { method: 'GET' }
  );
  return handleJson<PaperApiResponse>(res);
}

export async function fetchPaperAttemptsDetails(examName: string, year: string) {
  console.info(`[API: Test] Fetching bulk attempt details for ${examName} ${year}`);
  const res = await authenticatedFetch(
    `/testStatus/paperAttemptsDetails?examName=${examName}&year=${year}`, 
    { method: 'GET' }
  );
  return handleJson<PaperAttemptsResponse>(res);
}

export async function fetchTestContent(paperId: string): Promise<TestDefinition | null> {
  console.info(`[API: Test] Fetching questions for paper: ${paperId}`);
  const res = await authenticatedFetch(`/question/paperQuestions/${paperId}`, { method: 'GET' });
  
  // 🚨 Because of our global interceptor, json.data is ALREADY fully decrypted and parsed as an array!
  const json = await handleJson<{ data: unknown }>(res);

  let questionsArray: BackendQuestion[] = [];
  
  if (Array.isArray(json.data)) {
    questionsArray = json.data as BackendQuestion[];
  } else if (typeof json.data === 'object' && json.data !== null && 'data' in json.data) {
    const dataObj = json.data as { data: unknown };
    if (Array.isArray(dataObj.data)) {
      questionsArray = dataObj.data as BackendQuestion[];
    }
  }

  return mapBackendDataToDefinition(paperId, questionsArray);
}

export async function fetchLastTestStatus(paperId: string) {
  console.info(`[API: Test] Fetching last test status for paper: ${paperId}`);
  const res = await authenticatedFetch(`/testStatus/lastTestDetails?paperId=${paperId}`, { method: 'GET' });
  return handleJson<LastTestStatusResponse>(res);
}

export async function createTestSession(paperId: string) {
  console.info(`[API: Test] Creating new test session for paper: ${paperId}`);
  const res = await authenticatedFetch(`/testStatus/create`, { method: 'POST', body: JSON.stringify({ paperId }) });
  return handleJson<CreateTestResponse>(res);
}

export async function fetchTestSession(testStatusId: string) {
  console.info(`[API: Test] Fetching session data for session: ${testStatusId}`);
  const res = await authenticatedFetch(`/testStatus/getPaper?testStatusId=${testStatusId}`, { method: 'GET' });
  return handleJson<SessionDataResponse>(res);
}

export async function updateTestSession(payload: UpdateTestStatusPayload) {
  // Silent log here because this fires every 2 minutes (handled in testEngineStore.ts)
  const res = await authenticatedFetch(`/testStatus/update`, { method: 'POST', body: JSON.stringify(payload), keepalive: true });
  return handleJson<{ success: boolean; message: string }>(res);
}

export async function submitTestSession(payload: UpdateTestStatusPayload) {
  console.info(`[API: Test] Submitting final test evaluation for session: ${payload.testId}`);
  const res = await authenticatedFetch(`/testStatus/submitTest`, { method: 'POST', body: JSON.stringify(payload) });
  return handleJson<{ success: boolean; message: string }>(res);
}

// ==========================================
// MAPPERS
// ==========================================

function mapBackendDataToDefinition(paperId: string, questions: BackendQuestion[]): TestDefinition {
  questions.sort((a, b) => (a.questionNumber || 0) - (b.questionNumber || 0));

  const subjects = new Set<string>();
  questions.forEach(q => { if (q.subject) subjects.add(q.subject); });

  const sections: TestSection[] = [];
  let globalCounter = 0; 

  Array.from(subjects).forEach((subject) => {
    const subjectQuestions = questions.filter(q => q.subject === subject);
    
    const singleCorrect = subjectQuestions.filter(q => q.type?.toLowerCase().includes('single'));
    const multiCorrect = subjectQuestions.filter(q => q.type?.toLowerCase().includes('multi'));
    const numericals = subjectQuestions.filter(q => q.type?.toLowerCase().includes('integer') || q.type?.toLowerCase().includes('numerical'));
    const comprehensions = subjectQuestions.filter(q => q.type?.toLowerCase().includes('comprehension'));

    if (singleCorrect.length > 0) {
      const sectionId = `sec-${sections.length}`;
      sections.push({ id: sectionId, label: `${subject} - Single Correct`, subject: subject, questions: singleCorrect.map((q, idx) => mapSingleQuestion(q, ++globalCounter, sectionId, idx + 1)) });
    }
    if (multiCorrect.length > 0) {
      const sectionId = `sec-${sections.length}`;
      sections.push({ id: sectionId, label: `${subject} - Multi Correct`, subject: subject, questions: multiCorrect.map((q, idx) => mapSingleQuestion(q, ++globalCounter, sectionId, idx + 1)) });
    }
    if (comprehensions.length > 0) {
      const sectionId = `sec-${sections.length}`;
      sections.push({ id: sectionId, label: `${subject} - Comprehension`, subject: subject, questions: comprehensions.map((q, idx) => mapSingleQuestion(q, ++globalCounter, sectionId, idx + 1)) });
    }
    if (numericals.length > 0) {
      const sectionId = `sec-${sections.length}`;
      sections.push({ id: sectionId, label: `${subject} - Numerical`, subject: subject, questions: numericals.map((q, idx) => mapSingleQuestion(q, ++globalCounter, sectionId, idx + 1)) });
    }
  });

  return { id: paperId, title: "JEE Test", durationSeconds: 180 * 60, sections: sections };
}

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
    negativeMarks: q.negativeMarks || (kind === 'numerical' ? 0 : -1),
    sectionId: sectionId
  };
}