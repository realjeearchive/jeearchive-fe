import type { ReactNode } from "react";
import styles from "./Section.module.css";

interface Props {
  id?: string;
  /** id of the heading that names the section. */
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}

/**
 * A page section: vertical padding, and an inner box lined up with the nav
 * (same width and side padding), so text starts under the logo. Reveals its
 * `data-rise` children once it scrolls into view (sheet §3.3, §4).
 */
export function Section({ id, labelledBy, className, children }: Props) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={styles.section} data-reveal="">
      <div className={[styles.inner, className].filter(Boolean).join(" ")}>{children}</div>
    </section>
  );
}
