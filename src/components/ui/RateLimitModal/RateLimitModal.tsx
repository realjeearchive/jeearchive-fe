"use client";

import React from "react";
import { FiClock, FiRefreshCw } from "react-icons/fi";
import styles from "./RateLimitModal.module.css";
import { useRateLimitStore } from "@/store/useRateLimitStore";
import { Dialog, DialogContent } from "@/components/ui/Dialog";

export const RateLimitModal = () => {
  const isRateLimited = useRateLimitStore((s) => s.isRateLimited);

  const handleRefresh = () => {
    window.location.reload();
  };

  // There's no way to dismiss this short of reloading - block Escape and
  // outside-click so it can't be closed into an inconsistent state.
  const blockDismiss = (e: Event) => e.preventDefault();

  return (
    <Dialog open={isRateLimited} onOpenChange={() => {}}>
      <DialogContent
        title="Too many requests!"
        description="Take a short break. Refresh in a few seconds."
        overlayClassName={styles.overlay}
        className={styles.modal}
        onEscapeKeyDown={blockDismiss}
        onPointerDownOutside={blockDismiss}
        onInteractOutside={blockDismiss}
      >
        <div className={styles.iconWrapper}>
          <FiClock size={32} className={styles.icon} />
        </div>
        <h2 className={styles.title}>Too many requests!</h2>
        <p className={styles.description}>
          Take a short break. Refresh in a few seconds.
        </p>
        <button className={styles.refreshBtn} onClick={handleRefresh}>
          <FiRefreshCw size={16} className={styles.btnIcon} />
          Refresh Page
        </button>
      </DialogContent>
    </Dialog>
  );
};
