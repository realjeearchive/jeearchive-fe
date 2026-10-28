"use client";

import React from "react";
import styles from "./QuestionMain.module.css";
import { AlertCircle } from "lucide-react";

interface QuestionMainProps {
  children: React.ReactNode;
  status?: "correct" | "incorrect" | "unattempted";
}

export const QuestionMain = ({ children, status }: QuestionMainProps) => {
  return (
    <article className={styles.container} aria-label="Question content">
      {status === "unattempted" && (
        <div className={styles.banner}>
          <AlertCircle size={16} aria-hidden="true" />
          You did not attempt this question
        </div>
      )}
      {children}
    </article>
  );
};