"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import styles from "./LogoutConfirmModal.module.css";
import { api } from "@/lib/api/client";

interface LogoutConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  open,
  onClose,
  onConfirm,
}) => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Ensure portal only renders on the client to prevent SSR hydration errors.
  // A useState(() => typeof window !== "undefined") initializer looks
  // tempting here but is actually unsafe: it evaluates true on the client's
  // first hydration pass (window already exists there) while the server
  // rendered null, which is a real hydration mismatch - confirmed empirically
  // elsewhere in this codebase (see OfflineBanner's fix). The effect is the
  // correct way to delay until after hydration completes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- portal needs a post-hydration client mount; see comment above for why a lazy initializer is unsafe here.
    setMounted(true);
  }, []);

  if (!open || !mounted) return null;

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      // Hit the backend logout API
      await api.post("/auth/logout");
      onConfirm();
    } catch (error) {
      console.error("Logout API failed:", error);
      onConfirm();
    } finally {
      setIsLoggingOut(false);
    }
  };

  // 🔥 createPortal renders the modal at the root level (document.body)
  return createPortal(
    <div className={styles.overlay} aria-modal="true" role="dialog">
      <div className={styles.modal}>
        <h2 className={styles.title}>Log out</h2>
        <p className={styles.message}>
          Are you sure you want to log out of your account?
        </p>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onClose}
            disabled={isLoggingOut}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.logoutButton}
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Logging out..." : "Log out"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};