"use client";

import React, { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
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

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}>
      <DialogContent
        title="Log out"
        overlayClassName={styles.overlay}
        className={styles.modal}
        onEscapeKeyDown={isLoggingOut ? (e) => e.preventDefault() : undefined}
        onPointerDownOutside={isLoggingOut ? (e) => e.preventDefault() : undefined}
      >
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
      </DialogContent>
    </Dialog>
  );
};
