"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

export default function DashboardError({
  error,
  reset,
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
        height: "60vh",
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
        An unexpected error occurred while loading this page. You can try again, or head back to your dashboard.
      </p>
      <div style={{ display: "flex", gap: "12px" }}>
        <button
          onClick={() => reset()}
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
          <FiRefreshCw size={14} aria-hidden="true" /> Try again
        </button>
        <Link
          href="/dashboard"
          style={{
            display: "flex",
            alignItems: "center",
            padding: "8px 16px",
            borderRadius: "8px",
            border: "1px solid var(--text-secondary)",
            color: "var(--text-primary)",
            textDecoration: "none",
            fontWeight: 600,
          }}
        >
          Back to dashboard
        </Link>
      </div>
    </section>
  );
}
