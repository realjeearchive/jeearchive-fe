"use client";

import React, { useEffect, useState } from "react";
import { FiWifiOff } from "react-icons/fi";
import styles from "./OfflineBanner.module.css";

export const OfflineBanner = () => {
  // Starts false to match the server-rendered markup (navigator isn't
  // available there); the real state is read once mounted on the client.
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading real network state needs a client mount; an effect-free initial render would mismatch SSR whenever the client starts offline.
    setIsOffline(!navigator.onLine);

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
