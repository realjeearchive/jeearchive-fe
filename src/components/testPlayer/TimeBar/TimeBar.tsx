"use client";

import { useTestEngineStore } from "@/features/tests/testEngineStore";
import styles from "./TimeBar.module.css";

const MILESTONES = [1800, 600, 300, 60];

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

export function TimeBar() {
  const timeLeftSeconds = useTestEngineStore((s) => s.timeLeftSeconds);
  const announcement = MILESTONES.includes(timeLeftSeconds) ? `${timeLeftSeconds / 60} minutes remaining` : "";

  return (
    <div className={styles.root} role="timer" aria-label="Time remaining">
      <span className={styles.left}>Sections</span>
      <span className={`${styles.right} ${timeLeftSeconds < 300 ? styles.critical : ""}`}>
        Time Left : {formatTime(timeLeftSeconds)}
      </span>
      <span className="sr-only" aria-live="polite">{announcement}</span>
    </div>
  );
}
