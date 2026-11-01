"use client";

import React, { useEffect } from "react";
import styles from "./StreakPopup.module.css";
import { PiFireFill } from "react-icons/pi";
import { IoClose } from "react-icons/io5";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/Dialog";

interface StreakPopupProps {
  isOpen: boolean;
  onClose: () => void;
  streakCount: number;
}

export const StreakPopup: React.FC<StreakPopupProps> = ({ isOpen, onClose, streakCount }) => {
  // Auto-close after 6 seconds. Radix's own Presence handles the exit
  // animation and unmount timing, so this only needs to flip `isOpen`.
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => onClose(), 6000);
    return () => clearTimeout(timer);
  }, [isOpen, onClose]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        title="Streak Maintained!"
        overlayClassName={styles.overlay}
        className={styles.modal}
      >
        <DialogClose asChild>
          <button className={styles.closeBtn} aria-label="Close">
            <IoClose size={18} />
          </button>
        </DialogClose>

        <div className={styles.header}>
          <div className={styles.iconRing}>
            <PiFireFill className={styles.fireIcon} />
          </div>
          <h2 className={styles.title}>Streak Maintained!</h2>
        </div>

        <p className={styles.subtitle}>
          You are on a <strong>{streakCount} {streakCount === 1 ? "Day" : "Days"}</strong> streak. Keep it up!
        </p>
      </DialogContent>
    </Dialog>
  );
};
