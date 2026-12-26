"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiRefreshCw, FiWifiOff } from "react-icons/fi";
import styles from "./ServerUnreachable.module.css";

// Shown by ProtectedGate when the session couldn't be checked because the
// server didn't answer (offline, or the API restarting). The student is
// still logged in, so this offers a retry instead of the login page. It
// also retries by itself when the device comes back online.
export function ServerUnreachable({ onRetry, loginHref }: { onRetry: () => Promise<void>; loginHref: string }) {
  const [retrying, setRetrying] = useState(false);

  const retry = async () => {
    if (retrying) return;
    setRetrying(true);
    try {
      await onRetry();
    } finally {
      setRetrying(false);
    }
  };

  useEffect(() => {
    const onOnline = () => void retry();
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className={styles.container} aria-labelledby="server-unreachable-title">
      <FiWifiOff size={32} className={styles.icon} aria-hidden="true" />
      <h1 id="server-unreachable-title" className={styles.title}>
        Can&apos;t reach JEE Archive right now
      </h1>
      <p className={styles.text} role="status">
        Check your internet connection and try again. You&apos;re still logged in, and
        any test answers on this device are kept.
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.retry} onClick={retry} disabled={retrying}>
          <FiRefreshCw size={14} aria-hidden="true" /> {retrying ? "Trying again…" : "Try again"}
        </button>
        <Link href={loginHref} className={styles.login}>
          Go to login
        </Link>
      </div>
    </section>
  );
}
