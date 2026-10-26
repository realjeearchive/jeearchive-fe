"use client";

import React, { useEffect, useState } from "react";
import { FiWifiOff } from "react-icons/fi";
import styles from "./OfflineBanner.module.css";

export const OfflineBanner = () => {
  const [isOffline, setIsOffline] = useState(() => typeof navigator !== "undefined" && !navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className={styles.banner} role="status">
      <FiWifiOff size={14} aria-hidden="true" />
      <span>You&apos;re offline. Some features may not work until you reconnect.</span>
    </div>
  );
};
