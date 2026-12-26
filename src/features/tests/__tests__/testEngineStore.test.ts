import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HierarchicalSessionData } from "../types";

vi.mock("../api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api")>();
  return {
    ...actual,
    updateTestSession: vi.fn().mockResolvedValue({ success: true }),
    submitTestSession: vi.fn().mockResolvedValue({ success: true }),
  };
});

import { useTestEngineStore } from "../testEngineStore";
import { updateTestSession, submitTestSession } from "../api";

const FAKE_SESSION: HierarchicalSessionData = {
  session: {
    testId: "test-1",
    timeLeft: 10800,
    activeSection: null,
    activeQuestionId: null,
    status: "IN_PROGRESS",
    startTime: "2026-01-01T00:00:00.000Z",
  },
  paper: {
    id: "paper-1",
    examId: "exam-1",
    year: 2026,
    totalMarks: 16,
    totalDuration: 10800,
    totalQuestions: 4,
    exam: { name: "JEE_MAIN" },
  },
  Physics: {
    SingleCorrect: [
      {
        id: "q1",
        questionNumber: 1,
        content: "Question 1",
        subject: "Physics",
        type: "SingleCorrect",
        positiveMarks: 4,
        negativeMarks: -1,
        options: {
          optionAtext: "A",
          optionBtext: "B",
          optionCtext: "C",
          optionDtext: "D",
        },
      },
      {
        id: "q2",
        questionNumber: 2,
        content: "Question 2",
        subject: "Physics",
        type: "SingleCorrect",
        positiveMarks: 4,
        negativeMarks: -1,
        options: {
          optionAtext: "A",
          optionBtext: "B",
          optionCtext: "C",
          optionDtext: "D",
        },
      },
    ],
    Integer: [
      {
        id: "q3",
        questionNumber: 3,
        content: "Question 3",
        subject: "Physics",
        type: "Integer",
        positiveMarks: 4,
        negativeMarks: 0,
      },
      {
        id: "q4",
        questionNumber: 4,
        content: "Question 4",
        subject: "Physics",
        type: "Integer",
        positiveMarks: 4,
        negativeMarks: 0,
      },
    ],
  },
};

const initialState = useTestEngineStore.getState();

beforeEach(() => {
  useTestEngineStore.setState(initialState, true);
  localStorage.clear();
  vi.clearAllMocks();
});

describe("initFromBackendSession", () => {
  it("initializes the store from a hierarchical session", () => {
    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
    const state = useTestEngineStore.getState();

    expect(state.isInitialized).toBe(true);
    expect(state.sections).toHaveLength(2);
    expect(state.sections.map((s) => s.label)).toEqual([
      "Physics - Section A (MCQ)",
      "Physics - Section B (Numerical)",
    ]);

    const firstQuestionId = state.sections[0].questions[0].id;
    expect(state.activeQuestionId).toBe(firstQuestionId);
    expect(state.questionsById[firstQuestionId].status).toBe("notAnswered");
    expect(state.questionsById[firstQuestionId].isVisited).toBe(true);
  });
});

describe("selectOption", () => {
  beforeEach(() => {
    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
  });

  it("replaces the selection for a single-correct question", () => {
    useTestEngineStore.getState().selectOption("q1", "A");
    useTestEngineStore.getState().selectOption("q1", "B");
    expect(useTestEngineStore.getState().questionsById["q1"].selectedOptionIds).toEqual(["B"]);
  });

  it("toggles the selection for a multi-correct question", () => {
    useTestEngineStore.setState((state) => ({
      sections: state.sections.map((s) => ({
        ...s,
        questions: s.questions.map((q) => (q.id === "q1" ? { ...q, kind: "multi" as const } : q)),
      })),
    }));

    useTestEngineStore.getState().selectOption("q1", "A");
    expect(useTestEngineStore.getState().questionsById["q1"].selectedOptionIds).toEqual(["A"]);

    useTestEngineStore.getState().selectOption("q1", "B");
    expect(useTestEngineStore.getState().questionsById["q1"].selectedOptionIds).toEqual(["A", "B"]);

    useTestEngineStore.getState().selectOption("q1", "A");
    expect(useTestEngineStore.getState().questionsById["q1"].selectedOptionIds).toEqual(["B"]);
  });

  it("sets the numeric answer for a numerical question", () => {
    useTestEngineStore.getState().selectOption("q3", "42");
    expect(useTestEngineStore.getState().questionsById["q3"].numericAnswer).toBe("42");
  });
});

describe("syncWithServer / buildPayload", () => {
  beforeEach(() => {
    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
  });

  it("sends only changed questions plus the active question on auto-sync", async () => {
    useTestEngineStore.getState().toggleBookmark("q2");
    await useTestEngineStore.getState().syncWithServer();

    expect(updateTestSession).toHaveBeenCalledTimes(1);
    const payload = (updateTestSession as ReturnType<typeof vi.fn>).mock.calls[0][0];
    const syncedIds = Object.keys(payload.questionsById);

    // q1 is the active (first) question; q2 was just changed.
    expect(syncedIds.sort()).toEqual(["q1", "q2"]);
  });

  it("still re-syncs the active question on the next call even with no new changes", async () => {
    // Current behaviour: `activeQuestionId` is unconditionally added to the
    // sync set, so idsToSync is never empty while a question is active -
    // buildPayload only returns null when there is truly nothing to send.
    useTestEngineStore.getState().toggleBookmark("q2");
    await useTestEngineStore.getState().syncWithServer();
    vi.clearAllMocks();

    await useTestEngineStore.getState().syncWithServer();
    expect(updateTestSession).toHaveBeenCalledTimes(1);
    const payload = (updateTestSession as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(Object.keys(payload.questionsById)).toEqual(["q1"]);
  });
});

describe("submitTest", () => {
  beforeEach(() => {
    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
  });

  it("sends every question, not just changed ones", async () => {
    useTestEngineStore.getState().selectOption("q2", "A");
    await useTestEngineStore.getState().submitTest();

    expect(submitTestSession).toHaveBeenCalledTimes(1);
    const payload = (submitTestSession as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(Object.keys(payload.questionsById).sort()).toEqual(["q1", "q2", "q3", "q4"]);
  });
});

describe("submitTest on an uninitialized store", () => {
  it("rejects loudly instead of silently doing nothing", async () => {
    useTestEngineStore.setState(initialState, true);
    await expect(useTestEngineStore.getState().submitTest()).rejects.toThrow(
      "No active test session to submit."
    );
  });
});

describe("tickTimer autosave", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
  });

  afterEach(() => {
    useTestEngineStore.getState().stopTimer();
    vi.useRealTimers();
  });

  it("auto-syncs once every 2 minutes via the single store-driven timer", async () => {
    // 300 crosses exactly one multiple of 120 (-> 240, at tick 60) within the
    // next 121 ticks; the next one (120) lands at tick 180, outside the window.
    useTestEngineStore.setState({ timeLeftSeconds: 300 });
    useTestEngineStore.getState().startTimer();

    await vi.advanceTimersByTimeAsync(121_000);

    expect(updateTestSession).toHaveBeenCalledTimes(1);
  });
});

describe("tickTimer localStorage throttling", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
  });

  afterEach(() => {
    useTestEngineStore.getState().stopTimer();
    vi.useRealTimers();
  });

  it("saves to localStorage at most once every 5s, not every tick", async () => {
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem");
    useTestEngineStore.getState().startTimer();

    await vi.advanceTimersByTimeAsync(60_000);

    expect(setItemSpy.mock.calls.length).toBeLessThanOrEqual(12);
    setItemSpy.mockRestore();
  });
});

describe("navigation and status actions", () => {
  beforeEach(() => {
    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
  });

  it("setActiveSectionId jumps to that section's first question", () => {
    const secB = useTestEngineStore.getState().sections[1];
    useTestEngineStore.getState().setActiveSectionId(secB.id);
    const state = useTestEngineStore.getState();
    expect(state.activeQuestionId).toBe(secB.questions[0].id);
    expect(state.activeSectionId).toBe(secB.id);
  });

  it("setActiveSectionId is a no-op for an unknown section", () => {
    const before = useTestEngineStore.getState().activeQuestionId;
    useTestEngineStore.getState().setActiveSectionId("does-not-exist");
    expect(useTestEngineStore.getState().activeQuestionId).toBe(before);
  });

  it("jumpToQuestion marks a not-visited question visited and switches section", () => {
    useTestEngineStore.getState().jumpToQuestion("q3");
    const state = useTestEngineStore.getState();
    expect(state.activeQuestionId).toBe("q3");
    expect(state.questionsById["q3"].status).toBe("notAnswered");
    expect(state.questionsById["q3"].isVisited).toBe(true);
  });

  it("toggleBookmark flips isBookmarked and tracks the change", () => {
    useTestEngineStore.getState().toggleBookmark("q1");
    expect(useTestEngineStore.getState().questionsById["q1"].isBookmarked).toBe(true);
    useTestEngineStore.getState().toggleBookmark("q1");
    expect(useTestEngineStore.getState().questionsById["q1"].isBookmarked).toBe(false);
  });

  it("saveAndNext marks answered when a selection exists, then advances", () => {
    useTestEngineStore.getState().selectOption("q1", "A");
    useTestEngineStore.getState().saveAndNext();
    const state = useTestEngineStore.getState();
    expect(state.questionsById["q1"].status).toBe("answered");
    expect(state.activeQuestionId).toBe("q2");
  });

  it("saveAndNext marks notAnswered and does not advance past the last question", () => {
    useTestEngineStore.getState().jumpToQuestion("q4");
    useTestEngineStore.getState().saveAndNext();
    const state = useTestEngineStore.getState();
    expect(state.questionsById["q4"].status).toBe("notAnswered");
    expect(state.activeQuestionId).toBe("q4");
  });

  it("markForReview sets answeredAndMarked when answered, else markedForReview, and advances", () => {
    useTestEngineStore.getState().selectOption("q1", "A");
    useTestEngineStore.getState().markForReview();
    let state = useTestEngineStore.getState();
    expect(state.questionsById["q1"].status).toBe("answeredAndMarked");
    expect(state.activeQuestionId).toBe("q2");

    useTestEngineStore.getState().markForReview();
    state = useTestEngineStore.getState();
    expect(state.questionsById["q2"].status).toBe("markedForReview");
  });

  it("clearResponse resets the selection and status of the active question", () => {
    useTestEngineStore.getState().selectOption("q1", "A");
    useTestEngineStore.getState().clearResponse();
    const q1 = useTestEngineStore.getState().questionsById["q1"];
    expect(q1.selectedOptionIds).toEqual([]);
    expect(q1.numericAnswer).toBeNull();
    expect(q1.status).toBe("notAnswered");
  });

  it("reset stops the timer and restores the initial empty state", () => {
    useTestEngineStore.getState().startTimer();
    useTestEngineStore.getState().reset();
    const state = useTestEngineStore.getState();
    expect(state.isInitialized).toBe(false);
    expect(state.testId).toBeNull();
    expect(state.timerId).toBeNull();
  });
});

describe("initFromBackendSession restoring local progress", () => {
  it("prefers newer local progress over a stale backend session", () => {
    localStorage.setItem(
      "test_progress_test-1",
      JSON.stringify({
        testId: "test-1",
        questionsById: { q1: { ...(FAKE_SESSION as never as { Physics: { SingleCorrect: Array<Record<string, unknown>> } }).Physics.SingleCorrect[0], status: "answered", selectedOptionIds: ["A"] } },
        sectionTimeSpent: {},
        questionTimeSpent: { q1: 30 },
        timeLeftSeconds: 9000,
        activeQuestionId: "q2",
        activeSectionId: "sec-0",
        timestamp: Date.now(),
        createdAt: null,
      })
    );

    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
    const state = useTestEngineStore.getState();

    expect(state.timeLeftSeconds).toBe(9000);
    expect(state.activeQuestionId).toBe("q2");
    expect(state.questionsById["q1"].status).toBe("answered");
    // Saved by an older version without a saved-answer field: an "answered"
    // status means the pick was saved.
    expect(state.questionsById["q1"].savedOptionIds).toEqual(["A"]);
  });

  it("drops an old-format unsaved pick on a question that isn't on screen", () => {
    localStorage.setItem(
      "test_progress_test-1",
      JSON.stringify({
        testId: "test-1",
        questionsById: { q1: { status: "notAnswered", isVisited: true, selectedOptionIds: ["C"], numericAnswer: null } },
        sectionTimeSpent: {},
        questionTimeSpent: {},
        timeLeftSeconds: 9000,
        activeQuestionId: "q2",
        activeSectionId: "sec-0",
        timestamp: Date.now(),
        createdAt: null,
      })
    );

    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
    const q1 = useTestEngineStore.getState().questionsById["q1"];
    expect(q1.selectedOptionIds).toEqual([]);
    expect(q1.savedOptionIds).toEqual([]);
  });

  it("ignores local progress that isn't actually newer", () => {
    localStorage.setItem(
      "test_progress_test-1",
      JSON.stringify({
        testId: "test-1",
        questionsById: {},
        sectionTimeSpent: {},
        questionTimeSpent: {},
        timeLeftSeconds: FAKE_SESSION.session.timeLeft + 500,
        activeQuestionId: null,
        activeSectionId: null,
        timestamp: Date.now(),
        createdAt: null,
      })
    );

    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
    expect(useTestEngineStore.getState().timeLeftSeconds).toBe(FAKE_SESSION.session.timeLeft);
  });
});

describe("submitTest failure", () => {
  beforeEach(() => {
    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
  });

  it("stops the timer and re-throws when the backend rejects", async () => {
    (submitTestSession as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error("network down"));
    useTestEngineStore.getState().startTimer();

    await expect(useTestEngineStore.getState().submitTest()).rejects.toThrow("network down");
    expect(useTestEngineStore.getState().timerId).toBeNull();
  });
});

describe("in-flight sync safety", () => {
  beforeEach(() => {
    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
  });

  it("keeps changes made while a sync is in flight", async () => {
    let resolveSync!: () => void;
    (updateTestSession as ReturnType<typeof vi.fn>).mockImplementationOnce(
      () => new Promise<void>((resolve) => { resolveSync = resolve; })
    );

    useTestEngineStore.getState().toggleBookmark("q1");
    const syncPromise = useTestEngineStore.getState().syncWithServer();

    // A new edit arrives while the first sync is still in flight.
    useTestEngineStore.getState().toggleBookmark("q2");

    resolveSync();
    await syncPromise;

    expect(useTestEngineStore.getState().changedQuestionIds.has("q2")).toBe(true);
  });

  it("puts ids back on sync failure, merged with anything changed meanwhile", async () => {
    let rejectSync!: (err: Error) => void;
    (updateTestSession as ReturnType<typeof vi.fn>).mockImplementationOnce(
      () => new Promise<void>((_, reject) => { rejectSync = reject; })
    );

    useTestEngineStore.getState().toggleBookmark("q1");
    const syncPromise = useTestEngineStore.getState().syncWithServer();

    useTestEngineStore.getState().toggleBookmark("q2");

    rejectSync(new Error("network down"));
    await syncPromise;

    const changed = useTestEngineStore.getState().changedQuestionIds;
    expect(changed.has("q1")).toBe(true);
    expect(changed.has("q2")).toBe(true);
  });
});

describe("only saved answers count (NTA rule)", () => {
  beforeEach(() => {
    useTestEngineStore.getState().initFromBackendSession(FAKE_SESSION);
  });

  const lastPayload = (fn: unknown) => {
    const calls = (fn as ReturnType<typeof vi.fn>).mock.calls;
    return calls[calls.length - 1][0];
  };

  it("does not send a pick until it is saved", async () => {
    useTestEngineStore.getState().selectOption("q1", "A");
    await useTestEngineStore.getState().syncWithServer();
    expect(lastPayload(updateTestSession).questionsById.q1.userAnswer).toEqual([]);

    useTestEngineStore.getState().saveAndNext();
    await useTestEngineStore.getState().syncWithServer();
    expect(lastPayload(updateTestSession).questionsById.q1.userAnswer).toEqual(["A"]);
  });

  it("drops an unsaved pick when the student moves to another question", () => {
    useTestEngineStore.getState().selectOption("q1", "B");
    useTestEngineStore.getState().jumpToQuestion("q2");
    const q1 = useTestEngineStore.getState().questionsById["q1"];
    expect(q1.selectedOptionIds).toEqual([]);
    expect(q1.status).toBe("notAnswered");
  });

  it("goes back to the saved answer when a changed pick is left unsaved", () => {
    const s = useTestEngineStore.getState;
    s().selectOption("q1", "A");
    s().saveAndNext();
    s().jumpToQuestion("q1");
    s().selectOption("q1", "B");
    s().setActiveSectionId(s().sections[1].id);
    const q1 = s().questionsById["q1"];
    expect(q1.selectedOptionIds).toEqual(["A"]);
    expect(q1.status).toBe("answered");
  });

  it("submits saved answers only, not the pick on screen", async () => {
    const s = useTestEngineStore.getState;
    s().selectOption("q1", "A");
    s().saveAndNext(); // q1 saved, now on q2
    s().selectOption("q2", "B"); // never saved
    await s().submitTest();
    const qs = lastPayload(submitTestSession).questionsById;
    expect(qs.q1.userAnswer).toEqual(["A"]);
    expect(qs.q2.userAnswer).toEqual([]);
  });

  it("Mark for Review & Next with a pick saves it as answered and marked", async () => {
    const s = useTestEngineStore.getState;
    s().selectOption("q1", "C");
    s().markForReview();
    await s().submitTest();
    const q1 = lastPayload(submitTestSession).questionsById.q1;
    expect(q1.userAnswer).toEqual(["C"]);
    expect(q1.markedForReview).toBe(true);
  });

  it("saves a numerical answer with Save & Next", async () => {
    const s = useTestEngineStore.getState;
    s().jumpToQuestion("q3");
    s().selectOption("q3", "42");
    s().saveAndNext();
    await s().submitTest();
    expect(lastPayload(submitTestSession).questionsById.q3.userAnswer).toEqual(["42"]);
  });

  it("Clear Response also clears the saved answer", async () => {
    const s = useTestEngineStore.getState;
    s().selectOption("q1", "A");
    s().saveAndNext();
    s().jumpToQuestion("q1");
    s().clearResponse();
    await s().submitTest();
    expect(lastPayload(submitTestSession).questionsById.q1.userAnswer).toEqual([]);
  });

  it("treats answers loaded from the server as saved", async () => {
    const withAnswer = structuredClone(FAKE_SESSION);
    (withAnswer.Physics as Record<string, Array<Record<string, unknown>>>).SingleCorrect[1].attemptStatus = {
      userAnswer: ["D"], isVisited: true, markedForReview: false, timeSpent: 12, status: "ANSWERED",
    };
    useTestEngineStore.setState(initialState, true);
    useTestEngineStore.getState().initFromBackendSession(withAnswer);
    const s = useTestEngineStore.getState;
    expect(s().questionsById["q2"].status).toBe("answered");
    await s().submitTest();
    expect(lastPayload(submitTestSession).questionsById.q2.userAnswer).toEqual(["D"]);
  });
});
