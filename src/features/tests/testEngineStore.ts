// src/features/tests/testEngineStore.ts
import { create, StoreApi } from "zustand";
import { devtools } from "zustand/middleware";
import { del as delIdb } from "idb-keyval";
import {
  TestSection,
  BackendQuestion,
  BackendAttemptStatus,
  HierarchicalSessionData,
  UpdateTestStatusPayload
} from "./types";
import { QuestionState, QuestionStatus } from "./playertypes";
import { updateTestSession, submitTestSession, mapSingleQuestion } from "./api"; 

// --- TYPES ---
export interface SavedSessionData {
  testId: string;
  questionsById: Record<string, QuestionState>;
  sectionTimeSpent: Record<string, number>; 
  questionTimeSpent: Record<string, number>;
  timeLeftSeconds: number;
  activeQuestionId: string | null;
  activeSectionId: string | null;
  timestamp: number;
  createdAt: string | null; 
}

interface TestEngineState {
  isInitialized: boolean;
  isSyncing: boolean;
  testId: string | null;
  paperId: string | null; 
  title: string;
  formattedBannerText: string;
  sections: TestSection[];
  timeLeftSeconds: number;
  sectionTimeSpent: Record<string, number>;
  questionTimeSpent: Record<string, number>; // 🔥 FIX: Extracted to prevent questionsById re-renders every second
  activeSectionId: string | null;
  activeQuestionId: string | null;
  questionsById: Record<string, QuestionState>;
  changedQuestionIds: Set<string>; 
  paperMetadata: {
    year: number;
    month?: string;
    date?: string;
    shift?: string;
    examName?: string;
  } | null;
  
  createdAt: string | null;
  timerId: NodeJS.Timeout | null;
  timeUp: boolean;

  // Actions
  initFromBackendSession: (data: HierarchicalSessionData) => void;
  syncWithServer: () => Promise<void>;
  
  setActiveSectionId: (sectionId: string) => void;
  jumpToQuestion: (questionId: string) => void;
  selectOption: (questionId: string, value: string) => void;
  toggleBookmark: (questionId: string) => void;
  
  saveAndNext: () => void;
  markForReview: () => void;
  clearResponse: () => void;
  tickTimer: () => void;
  
  submitTest: () => Promise<void>;
  
  startTimer: () => void;
  stopTimer: () => void;
  reset: () => void;
}

// --- HELPERS ---
export const saveToLocal = (state: TestEngineState) => {
  if (!state.testId) return;
  const payload: SavedSessionData = {
    testId: state.testId,
    questionsById: state.questionsById,
    sectionTimeSpent: state.sectionTimeSpent, 
    questionTimeSpent: state.questionTimeSpent,
    timeLeftSeconds: state.timeLeftSeconds,
    activeQuestionId: state.activeQuestionId,
    activeSectionId: state.activeSectionId,
    timestamp: Date.now(),
    createdAt: state.createdAt,
  };
  try {
    localStorage.setItem(`test_progress_${state.testId}`, JSON.stringify(payload));
  } catch (e) {
    console.warn("Failed to save progress", e);
  }
};

let lastTickSave = 0;

// NTA rule: an answer counts only once it is saved ("Save & Next", or
// "Mark for Review & Next" with an option picked). A pick that is never
// saved is not sent to the server, not scored, and is dropped when the
// student moves to another question.
const isSavedStatus = (s: QuestionStatus) => s === "answered" || s === "answeredAndMarked";

const hasPick = (q: QuestionState) =>
  q.selectedOptionIds.length > 0 || (q.numericAnswer !== null && q.numericAnswer !== "");

/** Saves the on-screen pick as the question's answer, with the given status. */
const savePick = (q: QuestionState, status: QuestionStatus): QuestionState => {
  const picked = hasPick(q);
  return {
    ...q,
    status,
    savedOptionIds: picked ? [...q.selectedOptionIds] : [],
    savedNumericAnswer: picked ? q.numericAnswer : null,
  };
};

/** Puts the on-screen pick back to the saved answer (question left unsaved). */
const dropUnsavedPick = (q: QuestionState): QuestionState => ({
  ...q,
  selectedOptionIds: [...q.savedOptionIds],
  numericAnswer: q.savedNumericAnswer,
});

const mapBackendStatusToFrontend = (
  att: BackendAttemptStatus
): QuestionStatus => {
  const hasAnswer = att.userAnswer && att.userAnswer.length > 0;
  if (hasAnswer) {
    return att.markedForReview ? ("answeredAndMarked" as QuestionStatus) : ("answered" as QuestionStatus);
  }
  if (att.markedForReview) return "markedForReview" as QuestionStatus;
  if (att.isVisited) return "notAnswered" as QuestionStatus;
  return "notVisited" as QuestionStatus;
};

// [UPDATED] Helper to build consistent payload (Delta for sync, Full for submit)
const buildPayload = (state: TestEngineState, status: "IN_PROGRESS" | "COMPLETED"): UpdateTestStatusPayload | null => {
  if (!state.testId || !state.paperId) return null;

  const idsToSync = new Set<string>();

  if (status === "COMPLETED") {
    // 🚨 CRITICAL FIX: On submit, we MUST send every single question
    Object.keys(state.questionsById).forEach(id => idsToSync.add(id));
  } else {
    // On 2-minute auto-save, only send what has changed + the active question
    state.changedQuestionIds.forEach(id => idsToSync.add(id));
    if (state.activeQuestionId) idsToSync.add(state.activeQuestionId);
    
    // If nothing changed, skip the API call
    if (idsToSync.size === 0) return null;
  }

  const activeSecObj = state.sections.find(s => s.id === state.activeSectionId);
  const activeSubject = activeSecObj ? activeSecObj.subject : "General";

  const transformedQuestions: UpdateTestStatusPayload['questionsById'] = {};

  idsToSync.forEach((id) => {
    const q = state.questionsById[id];
    if (!q) return;

    transformedQuestions[q.questionId] = {
      questionId: q.questionId,
      userAnswer: q.savedNumericAnswer ? [q.savedNumericAnswer] : q.savedOptionIds,
      markedForReview: q.status === "markedForReview" || q.status === "answeredAndMarked",
      isVisited: q.isVisited,
      timeSpent: state.questionTimeSpent[q.questionId] || 0,
      status: q.status
    };
  });

  return {
    testId: state.testId,
    paperId: state.paperId,
    timeLeft: state.timeLeftSeconds,
    activeSection: activeSubject, 
    activeQuestionId: state.activeQuestionId,
    state: status,
    timeStamp: new Date().toISOString(),
    created_at: state.createdAt,
    questionsById: transformedQuestions
  };
};

// --- HIERARCHICAL PARSER ---
function parseHierarchicalData(data: HierarchicalSessionData): { sections: TestSection[], qMap: Record<string, QuestionState>, qTimeSpentMap: Record<string, number> } {
  const sections: TestSection[] = [];
  const qMap: Record<string, QuestionState> = {};
  const qTimeSpentMap: Record<string, number> = {};
  let globalCounter = 0;

  const ignoreKeys = ['session', 'paper', 'success', 'message'];
  const subjectKeys = Object.keys(data).filter(k => !ignoreKeys.includes(k));
  const preferredOrder = ["SingleCorrect", "MultiCorrect", "Comprehension", "Integer", "Numerical"];

  subjectKeys.forEach(subject => {
    const subjectData = data[subject] as Record<string, BackendQuestion[]>;
    if (!subjectData || typeof subjectData !== 'object') return;

    const availableTypes = Object.keys(subjectData).filter(key => 
      Array.isArray(subjectData[key]) && subjectData[key].length > 0
    );

    availableTypes.sort((a, b) => {
      const ixA = preferredOrder.indexOf(a);
      const ixB = preferredOrder.indexOf(b);
      return (ixA === -1 ? 99 : ixA) - (ixB === -1 ? 99 : ixB);
    });

    let sectionCharIndex = 0;

    availableTypes.forEach(typeKey => {
      const questionsList = subjectData[typeKey];
      questionsList.sort((a, b) => (a.questionNumber || 0) - (b.questionNumber || 0));

      const sectionId = `sec-${sections.length}`;
      const sectionChar = String.fromCharCode(65 + sectionCharIndex);
      sectionCharIndex++;

      const typeReadable = typeKey === "SingleCorrect" ? "MCQ" : (typeKey === "MultiCorrect" ? "Multi Correct" : "Numerical");

      let localCounter = 0; 

      const mappedQuestions = questionsList.map((q, idx) => {
        globalCounter++;
        localCounter++; 
        
        const tq = mapSingleQuestion(q, globalCounter, sectionId, idx + 1);
        tq.localQuestionNumber = localCounter; 

        const att: BackendAttemptStatus = q.attemptStatus || { 
            userAnswer: null, 
            isVisited: false, 
            markedForReview: false, 
            timeSpent: 0, 
            status: "NOT_VISITED" 
        };

        qTimeSpentMap[q.id] = att.timeSpent || 0;

        // The server only ever holds saved answers.
        const optionIds = (tq.kind !== 'numerical' && att.userAnswer) ? att.userAnswer : [];
        const numeric = (tq.kind === 'numerical' && att.userAnswer) ? att.userAnswer[0] : null;

        qMap[q.id] = {
          questionId: q.id,
          globalQuestionNumber: tq.globalQuestionNumber,
          localQuestionNumber: tq.localQuestionNumber, 
          status: mapBackendStatusToFrontend(att),
          isVisited: att.isVisited || false,
          timeSpentSeconds: att.timeSpent || 0, // Keeping for backwards compat temporarily
          isBookmarked: false,
          selectedOptionIds: optionIds,
          numericAnswer: numeric,
          savedOptionIds: [...optionIds],
          savedNumericAnswer: numeric,
        };
        return tq;
      });

      sections.push({ 
        id: sectionId, 
        label: `${subject} - Section ${sectionChar} (${typeReadable})`, 
        subject: subject, 
        questions: mappedQuestions 
      });
    });
  });
  return { sections, qMap, qTimeSpentMap };
}

function moveToNextQuestion(get: StoreApi<TestEngineState>['getState'], set: StoreApi<TestEngineState>['setState']) {
  const { sections, activeQuestionId } = get();
  const allQuestions = sections.flatMap((s) => s.questions);
  const currentIndex = allQuestions.findIndex((q) => q.id === activeQuestionId);

  if (currentIndex < allQuestions.length - 1) {
    const nextQ = allQuestions[currentIndex + 1];
    set((state): Partial<TestEngineState> => {
      const newQs = { ...state.questionsById };
      const newChanges = new Set(state.changedQuestionIds);
      
      if (newQs[nextQ.id].status === "notVisited") {
        newQs[nextQ.id] = { ...newQs[nextQ.id], status: "notAnswered" as QuestionStatus, isVisited: true };
        newChanges.add(nextQ.id); 
      }
      
      const nextState = { 
        activeQuestionId: nextQ.id, 
        activeSectionId: nextQ.sectionId, 
        questionsById: newQs,
        changedQuestionIds: newChanges 
      };
      saveToLocal({ ...state, ...nextState } as TestEngineState);
      return nextState;
    });
  }
}

function createInitialTestEngineState() {
  return {
    isInitialized: false,
    isSyncing: false,
    testId: null,
    paperId: null,
    title: "",
    formattedBannerText: "",
    sections: [],
    timeLeftSeconds: 0,
    sectionTimeSpent: {},
    questionTimeSpent: {},
    activeSectionId: null,
    activeQuestionId: null,
    questionsById: {},
    changedQuestionIds: new Set<string>(),
    paperMetadata: null,
    createdAt: null,
    timerId: null,
    timeUp: false,
  };
}

export const useTestEngineStore = create<TestEngineState>()(
  devtools((set, get) => ({
    ...createInitialTestEngineState(),

    initFromBackendSession: (data: HierarchicalSessionData) => {
      const { session, paper } = data;
      const { sections, qMap, qTimeSpentMap } = parseHierarchicalData(data);

      let initialQ = session.activeQuestionId || (sections[0]?.questions[0]?.id || null);
      let initialSec = initialQ ? (sections.find(s => s.questions.some(q => q.id === initialQ))?.id || null) : null;
      let finalTimeLeft = session.timeLeft;
      let finalSectionTimes: Record<string, number> = {};

      // 🔥 FIX: Attempt to load second-by-second progress from localStorage
      if (typeof window !== "undefined") {
        try {
          const localStr = localStorage.getItem(`test_progress_${session.testId}`);
          if (localStr) {
            const localProgress = JSON.parse(localStr) as SavedSessionData;
            
            // If the session isn't completed and local time left is less (meaning it's newer)
            if (session.status !== "COMPLETED" && localProgress.timeLeftSeconds < session.timeLeft) {
              console.info(`[TestEngine] Restoring newer local progress for session ${session.testId}`);
              
              // 1. Merge Questions
              Object.keys(localProgress.questionsById).forEach(qid => {
                if (!qMap[qid]) return;
                const local = localProgress.questionsById[qid] as Partial<QuestionState>;
                const merged = { ...qMap[qid], ...local } as QuestionState;
                if (local.savedOptionIds === undefined) {
                  // Written by an older version that kept no saved answer:
                  // the status says whether the pick on screen was saved.
                  const saved = isSavedStatus(merged.status);
                  merged.savedOptionIds = saved ? [...merged.selectedOptionIds] : [];
                  merged.savedNumericAnswer = saved ? merged.numericAnswer : null;
                }
                qMap[qid] = merged;
              });

              // 2. Merge Time Spent
              Object.keys(localProgress.questionTimeSpent || {}).forEach(qid => {
                qTimeSpentMap[qid] = localProgress.questionTimeSpent[qid];
              });

              // 3. Update active pointers & timers
              if (localProgress.activeQuestionId && qMap[localProgress.activeQuestionId]) {
                initialQ = localProgress.activeQuestionId;
                initialSec = localProgress.activeSectionId;
              }
              finalTimeLeft = localProgress.timeLeftSeconds;
              if (localProgress.sectionTimeSpent) {
                finalSectionTimes = localProgress.sectionTimeSpent;
              }
            }
          }
        } catch (e) {
          console.warn("[TestEngine] Failed to parse local progress", e);
        }
      }

      // Only the question on screen can have an unsaved pick.
      Object.keys(qMap).forEach(qid => {
        if (qid !== initialQ) qMap[qid] = dropUnsavedPick(qMap[qid]);
      });

      if (initialQ && qMap[initialQ]?.status === "notVisited") {
          qMap[initialQ] = { ...qMap[initialQ], status: "notAnswered" as QuestionStatus, isVisited: true };
      }

      // 🔥 FIXED: Calculate the banner text exactly once here
      const cleanExamName = (paper.exam?.name || "JEE MAIN").replace(/_/g, " ");
      const bannerParts = [
        cleanExamName,
        paper.year,
        paper.date,
        paper.month,
        paper.shift ? `${paper.shift} SHIFT` : ""
      ].filter(Boolean);
      const formattedBannerText = `${bannerParts.join(" ").toUpperCase()} UPDATED AS PER LATEST NTA PATTERN`;

      const newState = {
        isInitialized: true,
        testId: session.testId,
        paperId: paper.id, 
        // exam.name is JEE_MAIN / JEE_ADVANCED; this used to read "JEE JEE_MAIN 2024".
        title: `${paper.exam?.name === 'JEE_ADVANCED' ? 'JEE Advanced' : paper.exam?.name === 'JEE_MAIN' ? 'JEE Main' : `JEE ${paper.exam?.name || 'Test'}`} ${paper.year}`,
        formattedBannerText, // 🔥 ADD THIS TO NEW STATE
        timeLeftSeconds: finalTimeLeft,
        activeQuestionId: initialQ,
        activeSectionId: initialSec,
        questionsById: qMap,
        sections: sections,
        sectionTimeSpent: finalSectionTimes,
        questionTimeSpent: qTimeSpentMap, // 🔥 ADD THIS TO PREVENT TIMER RE-RENDERS
        paperMetadata: {
          year: paper.year,
          month: paper.month,
          date: paper.date,
          shift: paper.shift,
          examName: paper.exam?.name || "JEE MAIN",
        },
        createdAt: session.startTime || new Date().toISOString(),
      };

      set(newState);
      saveToLocal({ ...get(), ...newState } as TestEngineState);
    },

    syncWithServer: async () => {
      const state = get();
      if (state.isSyncing) return;
      const payload = buildPayload(state, "IN_PROGRESS");
      if (!payload) return;

      const pendingIds = state.changedQuestionIds;
      set({ changedQuestionIds: new Set(), isSyncing: true }); // new edits go into a fresh set
      try {
        console.info(`[TestEngine] Auto-syncing ${Object.keys(payload.questionsById).length} changed questions...`);
        await updateTestSession(payload);
      } catch (err) {
        // put the unsent ids back, merged with anything changed meanwhile
        set((s) => ({ changedQuestionIds: new Set([...pendingIds, ...s.changedQuestionIds]) }));
        console.error("[TestEngine] Auto-sync failed:", err);
      } finally {
        set({ isSyncing: false });
      }
    },

    setActiveSectionId: (sectionId) => {
      const { sections } = get();
      const targetSection = sections.find((s) => s.id === sectionId);
      if (!targetSection || !targetSection.questions.length) return;
      get().jumpToQuestion(targetSection.questions[0].id);
    },

    jumpToQuestion: (questionId) => {
      set((state): Partial<TestEngineState> => {
        const newQs = { ...state.questionsById };
        const newChanges = new Set(state.changedQuestionIds);

        // Leaving a question without saving drops its unsaved pick.
        const leaving = state.activeQuestionId;
        if (leaving && leaving !== questionId && newQs[leaving]) {
          newQs[leaving] = dropUnsavedPick(newQs[leaving]);
        }

        if (newQs[questionId].status === "notVisited") {
          newQs[questionId] = { ...newQs[questionId], status: "notAnswered" as QuestionStatus, isVisited: true };
          newChanges.add(questionId);
        }

        const section = state.sections.find((s) => s.questions.some((q) => q.id === questionId));
        const nextState = { 
          activeQuestionId: questionId, 
          activeSectionId: section?.id || state.activeSectionId, 
          questionsById: newQs,
          changedQuestionIds: newChanges
        };
        saveToLocal({ ...state, ...nextState } as TestEngineState);
        return nextState;
      });
    },

    selectOption: (questionId, value) => {
      set((state): Partial<TestEngineState> => {
        const prev = state.questionsById[questionId];
        const qDef = state.sections.flatMap(s => s.questions).find(q => q.id === questionId);
        
        let newIds = [...prev.selectedOptionIds];
        let newNum = prev.numericAnswer;

        if (qDef?.kind === "numerical") newNum = value;
        else if (qDef?.kind === "multi") newIds = newIds.includes(value) ? newIds.filter(id => id !== value) : [...newIds, value];
        else newIds = [value];

        // Only the on-screen pick changes; nothing to send to the server
        // until it is saved.
        const nextState = {
          questionsById: { ...state.questionsById, [questionId]: { ...prev, selectedOptionIds: newIds, numericAnswer: newNum } },
        };
        saveToLocal({ ...state, ...nextState } as TestEngineState);
        return nextState;
      });
    },

    toggleBookmark: (questionId) => {
      set((state): Partial<TestEngineState> => {
        const currentQ = state.questionsById[questionId];
        if (!currentQ) return {}; 
        const nextState = { 
          questionsById: { ...state.questionsById, [questionId]: { ...currentQ, isBookmarked: !currentQ.isBookmarked } },
          changedQuestionIds: new Set(state.changedQuestionIds).add(questionId)
        };
        saveToLocal({ ...state, ...nextState } as TestEngineState);
        return nextState;
      });
    },

    saveAndNext: () => {
      const { activeQuestionId, questionsById } = get();
      if (!activeQuestionId) return;
      const q = questionsById[activeQuestionId];
      const status: QuestionStatus = hasPick(q) ? "answered" : "notAnswered";

      set((state): Partial<TestEngineState> => {
        const nextState = {
          questionsById: { ...state.questionsById, [activeQuestionId]: savePick(q, status) },
          changedQuestionIds: new Set(state.changedQuestionIds).add(activeQuestionId)
        };
        saveToLocal({ ...state, ...nextState } as TestEngineState);
        return nextState;
      });
      moveToNextQuestion(get, set);
    },

    markForReview: () => {
      const { activeQuestionId, questionsById } = get();
      if (!activeQuestionId) return;
      const q = questionsById[activeQuestionId];
      // With an option picked this saves it too ("answered and marked",
      // which NTA evaluates); with none it only marks the question.
      const newStatus: QuestionStatus = hasPick(q) ? "answeredAndMarked" : "markedForReview";

      set((state): Partial<TestEngineState> => {
        const nextState = {
          questionsById: {
            ...state.questionsById,
            [activeQuestionId]: savePick(state.questionsById[activeQuestionId], newStatus)
          },
          changedQuestionIds: new Set(state.changedQuestionIds).add(activeQuestionId)
        };
        saveToLocal({ ...state, ...nextState } as TestEngineState);
        return nextState;
      });
      moveToNextQuestion(get, set);
    },

    clearResponse: () => {
      const { activeQuestionId } = get();
      if (!activeQuestionId) return;
      
      set((state): Partial<TestEngineState> => {
        const nextState = { 
          questionsById: { 
            ...state.questionsById, 
            [activeQuestionId]: { 
              ...state.questionsById[activeQuestionId], 
              selectedOptionIds: [],
              numericAnswer: null,
              savedOptionIds: [],
              savedNumericAnswer: null,
              status: "notAnswered" as QuestionStatus
            } 
          },
          changedQuestionIds: new Set(state.changedQuestionIds).add(activeQuestionId)
        };
        saveToLocal({ ...state, ...nextState } as TestEngineState);
        return nextState;
      });
    },

    startTimer: () => {
      if (get().timerId) return;
      const id = setInterval(() => { get().tickTimer(); }, 1000);
      set({ timerId: id });
    },

    stopTimer: () => {
      const { timerId } = get();
      if (timerId) {
        clearInterval(timerId);
        set({ timerId: null });
      }
    },

    reset: () => {
      get().stopTimer();
      set(createInitialTestEngineState());
    },

    tickTimer: () => {
      const { timeLeftSeconds, activeSectionId, activeQuestionId, sectionTimeSpent, questionTimeSpent } = get();
      if (timeLeftSeconds <= 0) {
        get().stopTimer();
        set({ timeUp: true });
        return;
      }
      
      const newTimeLeft = timeLeftSeconds - 1;
      if (newTimeLeft % 120 === 0 && newTimeLeft !== 0) get().syncWithServer();

      const newSectionTimes = { ...sectionTimeSpent };
      if (activeSectionId) newSectionTimes[activeSectionId] = (newSectionTimes[activeSectionId] || 0) + 1;

      const newQuestionTimes = { ...questionTimeSpent };
      if (activeQuestionId) {
        newQuestionTimes[activeQuestionId] = (newQuestionTimes[activeQuestionId] || 0) + 1;
      }

      set({ 
        timeLeftSeconds: newTimeLeft, 
        sectionTimeSpent: newSectionTimes, 
        questionTimeSpent: newQuestionTimes 
      });

      // Throttled to once per 5s so the per-second tick doesn't hit
      // localStorage every second; the hide/pagehide handler flushes the
      // last few seconds immediately when the tab goes away.
      const now = Date.now();
      if (now - lastTickSave >= 5000) {
        lastTickSave = now;
        saveToLocal(get());
      }
    },

    submitTest: async () => {
      const state = get();
      const payload = buildPayload(state, "COMPLETED");
      if (!payload) throw new Error("No active test session to submit.");

      get().stopTimer();

      try {
          console.info(`[TestEngine] Submitting final test payload for Session: ${payload.testId}`);
          await submitTestSession(payload);
          console.info("[TestEngine] Test Submitted Successfully!");

          // Clean up local storage and the IndexedDB session cache
          if (state.testId) {
              localStorage.removeItem(`test_progress_${state.testId}`);
              await delIdb(`test_session_${state.testId}`).catch(() => {});
          }

          // Reset changed IDs so we don't try to sync again if something persists
          set({ changedQuestionIds: new Set() });
      } catch (err) {
          console.error("[TestEngine] Final Submission failed:", err);
          // Re-throw so the UI (TestSubmissionSummary) can catch it and show a toast
          throw err;
      }
    },
  }),
  { name: "TestEngineStore" }),
);