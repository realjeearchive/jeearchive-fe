"use client";

import React from "react";
import { FiChevronDown } from "react-icons/fi";
import { Select, SelectTrigger, SelectValue, SelectIcon, SelectContent, SelectItem } from "@/components/ui/Select";
import styles from "./AnalyticsHeader.module.css";

export type TimeRange = "Last 3 Tests" | "Last 5 Tests" | "All Tests";
export type ExamTypeUI = "Overall" | "JEE Main" | "JEE Advanced";

const EXAM_OPTIONS: ExamTypeUI[] = ["Overall", "JEE Main", "JEE Advanced"];
const TIME_OPTIONS: TimeRange[] = ["Last 3 Tests", "Last 5 Tests", "All Tests"];

interface AnalyticsHeaderProps {
  selectedRange: TimeRange;
  onRangeChange: (range: TimeRange) => void;
  selectedExam: ExamTypeUI;
  onExamChange: (exam: ExamTypeUI) => void;
}

const AnalyticsHeader: React.FC<AnalyticsHeaderProps> = ({
  selectedRange,
  onRangeChange,
  selectedExam,
  onExamChange,
}) => {
  return (
    <nav className={styles.header} aria-label="Analytics filters">
      <div className={styles.filters}>
        <Select value={selectedExam} onValueChange={(v) => onExamChange(v as ExamTypeUI)}>
          <SelectTrigger className={styles.trigger} aria-label="Exam filter">
            <SelectValue />
            <SelectIcon>
              <FiChevronDown className={styles.chevron} aria-hidden="true" />
            </SelectIcon>
          </SelectTrigger>
          <SelectContent className={`${styles.menu} app-portal`} align="start" sideOffset={6}>
            {EXAM_OPTIONS.map((option) => (
              <SelectItem key={option} value={option} className={styles.menuItem}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedRange} onValueChange={(v) => onRangeChange(v as TimeRange)}>
          <SelectTrigger className={styles.trigger} aria-label="Time range">
            <SelectValue />
            <SelectIcon>
              <FiChevronDown className={styles.chevron} aria-hidden="true" />
            </SelectIcon>
          </SelectTrigger>
          <SelectContent className={`${styles.menu} app-portal`} align="start" sideOffset={6}>
            {TIME_OPTIONS.map((option) => (
              <SelectItem key={option} value={option} className={styles.menuItem}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </nav>
  );
};

export default AnalyticsHeader;
