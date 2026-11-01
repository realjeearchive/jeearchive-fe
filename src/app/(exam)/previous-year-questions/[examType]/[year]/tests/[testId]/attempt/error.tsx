"use client";

import { useEffect } from "react";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

export default function AttemptError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        gap: "16px",
        padding: "24px",
        textAlign: "center",
      }}
      aria-label="Something went wrong"
    >
      <FiAlertTriangle size={32} color="var(--color-error-main)" aria-hidden="true" />
      <div style={{ color: "var(--text-primary)", fontSize: "18px", fontWeight: 600 }} role="alert">
        Something went wrong
      </div>
      <p style={{ color: "var(--text-secondary)", fontSize: "14px", maxWidth: "360px" }}>
        Your answers are saved on this device — reload to continue.
      </p>
      <button
        onClick={() => window.location.reload()}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "8px 16px",
          background: "var(--color-brand-primary)",
          color: "#000",
          borderRadius: "8px",
          border: "none",
          cursor: "pointer",
          fontWeight: 600,
        }}
      >
        <FiRefreshCw size={14} aria-hidden="true" /> Reload
      </button>
    </section>
  );
}
