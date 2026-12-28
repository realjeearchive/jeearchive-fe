import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "light" | "ghost" | "bigSolid" | "bigLine" | "navWhite";

interface ButtonProps {
  href: string;
  variant: ButtonVariant;
  children: ReactNode;
  /** 17px icon that swaps for an arrow on hover. */
  icon?: ReactNode;
  className?: string;
}

const BIG: ButtonVariant[] = ["bigSolid", "bigLine"];

/** Link button. Sizes and hovers: sheet §3.12; big ones copy Notchnook's hero. */
export function Button({ href, variant, children, icon, className }: ButtonProps) {
  if (BIG.includes(variant)) {
    return (
      <Link href={href} className={[styles.button, styles[variant], className].filter(Boolean).join(" ")}>
        <span className={styles.label}>{children}</span>
        <svg className={styles.nudge} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </Link>
    );
  }
  return (
    <Link href={href} className={[styles.button, styles[variant], className].filter(Boolean).join(" ")}>
      {icon && (
        <span className={styles.ico} aria-hidden="true">
          <span className={styles.icon}>
            {icon}
          </span>
          <svg className={styles.arrow} viewBox="0 0 24 24">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      )}
      {children}
    </Link>
  );
}
