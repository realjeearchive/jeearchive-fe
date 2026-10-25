"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { ProtectedGate } from "@/components/auth/ProtectedGate";
import Sidebar from "@/components/layout/Sidebar/Sidebar";
import Header from "@/components/layout/Header/Header";
import AnnouncementBar from "@/components/layout/AnnouncementBar/AnnouncementBar"; // 🔥 Imported Announcement Bar
import styles from "./layout.module.css";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  // 1. Hooks must be at the top
  const pathname = usePathname();
  const [isSidebarToggled, setIsSidebarToggled] = useState<boolean>(false);

  // --- FULL SCREEN DETECTION LOGIC ---
  const isChapterTestPage =
    pathname?.includes("/chapter-wise-questions/") &&
    pathname.split("/").length >= 6;

  // 4. Standard Dashboard UI
  const toggleSidebar = (): void => {
    setIsSidebarToggled((prev) => !prev);
  };

  const handleOverlayClick = () => {
    // Only used on mobile to close the sidebar.
    // On mobile, isSidebarToggled = true means OPEN.
    // So setting to false closes it.
    setIsSidebarToggled(false);
  };

  return (
    <ProtectedGate>
      {isChapterTestPage ? (
        // >> Full screen test page: no Header, no Sidebar, no AnnouncementBar <<
        <>{children}</>
      ) : (
        // 🔥 NEW: rootWrapper ensures vertical stacking of the announcement bar and the app layout
        <div className={styles.rootWrapper}>

          {/* 🔥 The Announcement Bar */}
          <AnnouncementBar />

          <div className={styles.appWrap}>
            {isSidebarToggled && (
              <div
                className={styles.mobileOverlay}
                onClick={handleOverlayClick}
              />
            )}

            <div
              className={`${styles.sidebarContainer} ${
                isSidebarToggled ? styles.toggled : ""
              }`}
            >
              <Sidebar toggleSidebar={toggleSidebar} />
            </div>

            <main className={styles.dashboard}>
              <Header isSidebarToggled={isSidebarToggled} toggleSidebar={toggleSidebar} />
              <div className={styles.dashboardRight}>{children}</div>
            </main>
          </div>
        </div>
      )}
    </ProtectedGate>
  );
}