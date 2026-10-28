"use client";

import React, { useState, useEffect } from "react";
import styles from "./SolutionHeader.module.css";
import { AlertTriangle, ArrowLeft, Atom, Bookmark, Clock, PauseCircle, PlayCircle, FileText, FlaskConical, Maximize2, Menu, Minimize2, Sigma } from "lucide-react";

interface SolutionHeaderProps {
  testName: string;
  activeSubject: "Physics" | "Chemistry" | "Mathematics";
  onBack: () => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  mode?: "solution" | "practice";
  activeTab: "question" | "solution" | "history";
  onTabChange: (tab: "question" | "solution" | "history") => void;
  isCurrentQuestionSubmitted: boolean;
  timerSlot?: React.ReactNode;
  isTimerRunning?: boolean;
  onToggleTimer?: () => void;
  marksPos?: number;
  marksNeg?: number;
  showTools?: boolean;
  isBookmarked?: boolean;
  onBookmark?: () => void;
  showTimerPrompt?: boolean;
}

export const SolutionHeader = ({
  testName,
  activeSubject,
  onBack,
  isSidebarOpen,
  onToggleSidebar,
  mode = "solution",
  activeTab,
  onTabChange,
  isCurrentQuestionSubmitted,
  timerSlot,
  isTimerRunning,
  onToggleTimer,
  marksPos,
  marksNeg,
  showTools,
  isBookmarked,
  onBookmark,
  showTimerPrompt,
}: SolutionHeaderProps) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sync state if user exits fullscreen via Escape key
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (err) {
      console.error("Fullscreen failed:", err);
    }
  };

  const getTabsRowClass = () => {
    if (activeTab === "solution" || activeTab === "history")
      return `${styles.tabsRow} ${styles.tabsRowSolution}`;
    switch (activeSubject) {
      case "Mathematics": return `${styles.tabsRow} ${styles.tabsRowMath}`;
      case "Physics": return `${styles.tabsRow} ${styles.tabsRowPhy}`;
      case "Chemistry": return `${styles.tabsRow} ${styles.tabsRowChem}`;
      default: return styles.tabsRow;
    }
  };

  const renderSubjectTab = (
    subject: "Physics" | "Chemistry" | "Mathematics",
    Icon: React.ElementType
  ) => {
    const isSubjectActive = activeSubject === subject;
    if (mode === "practice" && !isSubjectActive) return null;

    return (
      <button
        key={subject}
        className={`${styles.tab} ${subject === "Mathematics" ? styles.tabMath : subject === "Physics" ? styles.tabPhy : styles.tabChem} ${activeTab === "question" ? styles.active : ""}`}
        onClick={() => onTabChange("question")}
        aria-pressed={activeTab === "question" && isSubjectActive}
      >
        <Icon className={styles.tabIcon} aria-hidden="true" />
        <span>{subject}</span>
      </button>
    );
  };

  return (
    <header className={styles.container} role="banner">
      <div className={styles.topRow}>
        <div className={styles.leftSection}>
          <button onClick={onBack} className={styles.backBtn} aria-label="Go back">
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <div className={styles.titleBlock}>
            <h1 className={styles.mainTitle}>
              {mode === "practice" ? "Chapter Practice" : "Solutions"}
            </h1>
            <span className={styles.subTitle}>{testName}</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {/* Fullscreen Toggle */}
          <button
            className={styles.settingsBtn}
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? (
              <Minimize2 size={14} aria-hidden="true" />
            ) : (
              <Maximize2 size={14} aria-hidden="true" />
            )}
          </button>

          {!isSidebarOpen && (
            <button
              className={styles.settingsBtn}
              onClick={onToggleSidebar}
              aria-label="Open question panel"
            >
              <Menu size={14} aria-hidden="true" /> <span>Question Panel</span>
            </button>
          )}
        </div>
      </div>

      <nav className={getTabsRowClass()} aria-label="Subject and solution tabs">
        {renderSubjectTab("Mathematics", Sigma)}
        {renderSubjectTab("Physics", Atom)}
        {renderSubjectTab("Chemistry", FlaskConical)}

        {isCurrentQuestionSubmitted && (
          <>
            <button
              className={`${styles.tab} ${styles.tabSolution} ${activeTab === "solution" ? styles.active : ""}`}
              onClick={() => onTabChange("solution")}
              aria-pressed={activeTab === "solution"}
            >
              <FileText className={styles.tabIcon} size={16} strokeWidth={2} aria-hidden="true" />
              <span>Solutions</span>
            </button>

            <button
              className={`${styles.tab} ${styles.tabSolution} ${activeTab === "history" ? styles.active : ""}`}
              onClick={() => onTabChange("history")}
              aria-pressed={activeTab === "history"}
            >
              <Clock className={styles.tabIcon} size={16} strokeWidth={2} aria-hidden="true" />
              <span>History</span>
            </button>
          </>
        )}

        {showTools && (
          <div className={styles.toolsContainer}>
            <div className={styles.timerWrapper}>
              <button
                onClick={onToggleTimer}
                className={`${styles.timerBlock} ${!isTimerRunning ? styles.timerPaused : ""}`}
                title={isTimerRunning ? "Pause Timer" : "Start Timer"}
                aria-label={`${isTimerRunning ? "Pause" : "Start"} timer`}
              >
                <span>{timerSlot ?? "00:00"}</span>
                {isTimerRunning ? <PauseCircle size={16} aria-hidden="true" /> : <PlayCircle size={16} aria-hidden="true" />}
              </button>

              {showTimerPrompt && !isTimerRunning && (
                <div className={styles.timerPrompt} role="status">Click to start timer</div>
              )}
            </div>

            <div className={styles.divider} aria-hidden="true" />

            <div className={styles.marksBlock}>
              <span className={styles.posMark}>+{marksPos}</span>
              <span style={{ color: "var(--text-secondary)" }}> / </span>
              <span className={styles.negMark}>-{marksNeg}</span>
            </div>

            <button
              className={`${styles.actionBtn} ${isBookmarked ? styles.activeBookmark : ""}`}
              onClick={onBookmark}
              aria-label={isBookmarked ? "Remove bookmark" : "Bookmark this question"}
              aria-pressed={isBookmarked}
            >
              <Bookmark size={13} fill={isBookmarked ? "currentColor" : "none"} aria-hidden="true" />
              <span className={styles.btnText}>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
            </button>

            <button
              className={`${styles.actionBtn} ${styles.reportBtn}`}
              aria-label="Report this question (Coming Soon)"
              title="Coming Soon"
              disabled
              style={{ opacity: 0.5, cursor: "not-allowed" }}
            >
              <AlertTriangle size={13} aria-hidden="true" />{" "}
              <span className={styles.btnText}>Report (Soon)</span>
            </button>
          </div>
        )}
      </nav>
    </header>
  );
};