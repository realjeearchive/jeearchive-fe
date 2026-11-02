"use client";

import React from "react";
import { FiChevronDown } from "react-icons/fi";
import { Select, SelectTrigger, SelectValue, SelectIcon, SelectContent, SelectItem } from "@/components/ui/Select";
import styles from "./DashboardHeader.module.css";

export type ExamFilter = "overall" | "jeeMain" | "jeeAdvanced";
export type ViewMode = "test" | "chapter";

const EXAM_LABELS: Record<ExamFilter, string> = {
  overall: "Overall",
  jeeMain: "JEE Main",
  jeeAdvanced: "JEE Advanced",
};

const VIEW_LABELS: Record<ViewMode, string> = {
  test: "Full Mock Tests",
  chapter: "Chapter-wise Practice",
};

interface DashboardHeaderProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  examFilter: ExamFilter;
  onExamFilterChange: (filter: ExamFilter) => void;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  currentView,
  onViewChange,
  examFilter,
  onExamFilterChange,
}) => {
  const examOptions: ExamFilter[] = ["overall", "jeeMain", "jeeAdvanced"];
  const viewOptions: ViewMode[] = ["test", "chapter"];

  return (
    <nav className={styles.headerContainer} aria-label="Dashboard filters">
      <Select value={examFilter} onValueChange={(v) => onExamFilterChange(v as ExamFilter)}>
        <SelectTrigger className={styles.triggerButton} aria-label="Exam filter">
          <span className={styles.triggerText}>
            <SelectValue />
          </span>
          <SelectIcon>
            <FiChevronDown className={styles.chevron} aria-hidden="true" />
          </SelectIcon>
        </SelectTrigger>
        <SelectContent className={`${styles.dropdownMenu} app-portal`} align="start" sideOffset={6}>
          {examOptions.map((option) => (
            <SelectItem key={option} value={option} className={styles.menuItem}>
              {EXAM_LABELS[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={currentView} onValueChange={(v) => onViewChange(v as ViewMode)}>
        <SelectTrigger className={styles.triggerButton} aria-label="View mode">
          <span className={styles.triggerText}>
            <SelectValue />
          </span>
          <SelectIcon>
            <FiChevronDown className={styles.chevron} aria-hidden="true" />
          </SelectIcon>
        </SelectTrigger>
        <SelectContent className={`${styles.dropdownMenu} app-portal`} align="start" sideOffset={6}>
          {viewOptions.map((option) => (
            <SelectItem key={option} value={option} className={styles.menuItem}>
              {VIEW_LABELS[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </nav>
  );
};

export default DashboardHeader;
