"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTestEngineStore, saveToLocal } from "@/features/tests/testEngineStore";
import { useShallow } from "zustand/react/shallow";
import { useTestPlayerTheme } from "@/features/tests/useTestPlayerTheme";
import { useTestPlayerAccessibility } from "@/features/tests/useTestPlayerAccessibility";

// Components
import { TopStrip } from "../TopStrip/TopStrip";
import { TitleBar } from "../TitleBar/TitleBar";
import { TimeBar } from "../TimeBar/TimeBar";
import { SectionTabsBar } from "../SectionTabsBar/SectionTabsBar";
import { MarksInfoBar } from "../MarksInfoBar/MarksInfoBar";
import { QuestionMetaBar } from "../QuestionMetaBar/QuestionMetaBar";
import { Sidebar } from "../RightColumnSidebar/RightColumnSidebar";
import { SectionInstructionsBox } from "../SectionInstructionsBox/SectionInstructionsBox";
import { QuestionBlock } from "../QuestionBlock/QuestionBlock";
import StatusButton from "../StatusButton/StatusButton";
import CursorTrail from "../CursorTrail/CursorTrail";
import ScreenMagnifier from "../ScreenMagnifier/ScreenMagnifier";

import styles from "./TestPlayerLayout.module.css";
import { negativeMarkSize } from "@/utils/marks";

export function TestPlayerLayout() {
  const {
    sections,
    activeSectionId,
    activeQuestionId,
    questionsById,
    isInitialized,
    selectOption,
    saveAndNext,
    clearResponse,
    markForReview,
    startTimer,
    stopTimer,
    timeUp,
  } = useTestEngineStore(
    useShallow((s) => ({
      sections: s.sections,
      activeSectionId: s.activeSectionId,
      activeQuestionId: s.activeQuestionId,
      questionsById: s.questionsById,
      isInitialized: s.isInitialized,
      selectOption: s.selectOption,
      saveAndNext: s.saveAndNext,
      clearResponse: s.clearResponse,
      markForReview: s.markForReview,
      startTimer: s.startTimer,
      stopTimer: s.stopTimer,
      timeUp: s.timeUp,
    }))
  );

  const router = useRouter();
  const { theme, setTheme } = useTestPlayerTheme();
  const { cursorTrailEnabled } = useTestPlayerAccessibility();
  const [isMobile, setIsMobile] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Centralized timer logic using the store's built-in actions
  useEffect(() => {
    if (!isInitialized) return;
    startTimer();
    return () => {
      stopTimer();
    };
  }, [isInitialized, startTimer, stopTimer]);

  // Time's up: hand off to the submit page, which auto-submits.
  useEffect(() => {
    if (!timeUp) return;
    const search = window.location.search;
    router.replace(`${window.location.pathname}/submit${search}${search ? "&" : "?"}auto=1`);
  }, [timeUp, router]);

  // Flush any unsynced answers before the tab goes away, so a background
  // tab switch or close doesn't lose answers that would otherwise wait for
  // the next 2-minute autosave.
  useEffect(() => {
    if (!isInitialized) return;
    const flush = () => {
      if (document.visibilityState === "hidden") {
        saveToLocal(useTestEngineStore.getState());
        useTestEngineStore.getState().syncWithServer();
      }
    };
    const onPageHide = () => {
      saveToLocal(useTestEngineStore.getState());
      useTestEngineStore.getState().syncWithServer();
    };
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", onPageHide);
    return () => { document.removeEventListener("visibilitychange", flush); window.removeEventListener("pagehide", onPageHide); };
  }, [isInitialized]);

  useEffect(() => {
    const checkScreen = () => {
      const mobile = window.innerWidth < 900;
      setIsMobile(mobile);
      if (!mobile) setIsSidebarOpen(false);
    };
    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("test-player-theme") as "light" | "dark" | null;
    if (saved) setTheme(saved);
  }, [setTheme]);

  const handleKeyNavigation = useCallback((e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    // Add logging here later if needed for shortcuts
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyNavigation);
    return () => window.removeEventListener("keydown", handleKeyNavigation);
  }, [handleKeyNavigation]);

  if (!isInitialized || !activeSectionId || !activeQuestionId) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p role="status" aria-live="polite">Loading Question Data...</p>
      </div>
    );
  }

  const activeSection = sections.find((s) => s.id === activeSectionId);
  if (!activeSection) return <div role="alert">Error: Active section not found.</div>;

  const activeQuestionDef = activeSection.questions.find((q) => q.id === activeQuestionId);
  if (!activeQuestionDef) return <div role="alert">Error: Active question not found.</div>;

  const activeQuestionState = questionsById[activeQuestionId];
  if (!activeQuestionState) return <div role="alert">Error: Question state missing.</div>;

  const templateQuestion = activeSection.questions[0];
  const currentSectionType = templateQuestion?.kind || "single";
  const posMark = templateQuestion?.correctMarks || 4;
  // Stored as -1 in the test player; the instructions box wants 1.
  const negMark = negativeMarkSize(templateQuestion?.negativeMarks, 0);

  return (
    <div id="test-player-root" className={`${styles.page} ${theme === "dark" ? "dark" : ""}`}>
      <TopStrip />
      <div className={styles.mainGrid}>
        <div className={styles.left}>
          <TitleBar />
          <TimeBar />
          <SectionTabsBar />
          <MarksInfoBar />
          <div className={styles.QuestionScrollArea}>
            <QuestionMetaBar
              questionNumber={activeQuestionState.localQuestionNumber}
            />
            <main id="question-content-area">
              <section className={styles.questionArea}>
                <SectionInstructionsBox
                  title={activeSection.label}
                  maxMarks={activeSection.questions.length * posMark}
                  questionCount={activeSection.questions.length}
                  sectionType={currentSectionType}
                  positiveMark={posMark}
                  negativeMark={negMark}
                />
                <QuestionBlock
                  question={activeQuestionDef}
                  questionState={activeQuestionState}
                  onSelectOption={(val) => selectOption(activeQuestionId, val)}
                />
              </section>
            </main>
          </div>
          <footer className={styles.bottomBar}>
            <div className={styles.bottomBarLeft}>
              <StatusButton label="Mark for Review & Next" variant="outline" onClick={markForReview} />
              <StatusButton label="Clear Response" variant="outline" onClick={clearResponse} />
            </div>
            <div className={styles.bottomBarRight}>
              {/* 🔥 FIXED: Now an outline variant to match the white button style */}
              <StatusButton label="Save & Next" variant="outline" onClick={saveAndNext} />
            </div>
          </footer>
        </div>
        <aside className={`${styles.sidebar} ${isMobile ? (isSidebarOpen ? styles.sidebarOpen : styles.sidebarClosed) : ""}`}>
          {isMobile && isSidebarOpen && (
            <button className={styles.closeArrow} onClick={() => setIsSidebarOpen(false)} aria-label="Close sidebar">›</button>
          )}
          <div className={styles.sidebarContent}>
            <Sidebar />
          </div>
        </aside>
      </div>
      {isMobile && !isSidebarOpen && (
        <button className={styles.openArrow} onClick={() => setIsSidebarOpen(true)} aria-label="Open sidebar">‹</button>
      )}
      
      {cursorTrailEnabled && <CursorTrail />}
      <ScreenMagnifier />
    </div>
  );
}