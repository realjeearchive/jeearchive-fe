import styles from "./SectionHead.module.css";

interface Props {
  id?: string;
  eyebrow: string;
  /** Two-tone heading, as in the hero: the second part is quieter. */
  title: { lead: string; quiet: string };
  /** Text, or text with a link in it. */
  lede?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}

/** Eyebrow pill, heading and lede (sheet §3.3), revealed in that order. */
export function SectionHead({ id, eyebrow, title, lede, align = "left", className }: Props) {
  return (
    <div className={[styles.head, align === "center" ? styles.center : "", className].filter(Boolean).join(" ")}>
      <span className={styles.eyebrow} data-rise="" style={{ "--i": 0 } as React.CSSProperties}>
        {eyebrow}
      </span>
      <h2 id={id} className={styles.title} data-rise="" style={{ "--i": 1 } as React.CSSProperties}>
        {title.lead} <span className={styles.quiet}>{title.quiet}</span>
      </h2>
      {lede && (
        <p className={styles.lede} data-rise="" style={{ "--i": 2 } as React.CSSProperties}>
          {lede}
        </p>
      )}
    </div>
  );
}
