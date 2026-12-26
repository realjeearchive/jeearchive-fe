"use client";

import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
import styles from "./header.module.css";
// 🔥 Added PiFire (outline) alongside PiFireFill for that true "unfilled" look
import { PiSidebar, PiDiscordLogo, PiFireFill, PiFire } from "react-icons/pi";
import { IoChevronBack, IoChevronForward, IoCalendarOutline, IoTimeOutline } from "react-icons/io5";
import { FiBell, FiTarget } from "react-icons/fi";
import { useRouter, usePathname } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import { useUserStore } from "@/store";
import { useStreakStore } from "@/store/useStreakStore";

import { NotificationPopup, type NotificationItem } from "@/components/popups/NotificationPopup/NotificationPopup";
import { useStreakQuery } from "@/features/streak/useStreakQuery";
import {
  listMayHaveChanged,
  useMarkAllNotificationsRead,
  useMarkNotificationsRead,
  useNotificationsListQuery,
  useUnreadCountQuery,
} from "@/features/notification/useNotificationsQuery";
import { flattenPages } from "@/features/notification/cache";
import { StreakPopup } from "@/components/popups/StreakPopup/StreakPopup";
import { DailyGoalPopup } from "@/components/popups/DailyGoalPopup/DailyGoalPopup";
import { DISCORD_URL } from "@/config/contact";

interface HeaderProps {
  isSidebarToggled: boolean;
  toggleSidebar: () => void;
}

// The parts of the (not yet in TS's DOM lib everywhere) Navigation API we use.
interface NavigationLike {
  canGoBack: boolean;
  canGoForward: boolean;
  addEventListener(type: "currententrychange", listener: () => void): void;
  removeEventListener(type: "currententrychange", listener: () => void): void;
}

const UUID_PATTERN =/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const formatSegment = (segment: string): string => {
  return segment
    .split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const getPageTitle = (path: string): string | null => {
  const segments = path.split("/").filter(Boolean);
  if (segments.length === 0) return null;
  
  const meaningfulSegments = segments.filter(segment => !UUID_PATTERN.test(segment));
  if (meaningfulSegments.length === 0) return null;
  
  return formatSegment(meaningfulSegments[meaningfulSegments.length - 1]);
};

const Header: React.FC<HeaderProps> = ({ isSidebarToggled, toggleSidebar }) => {
  const router = useRouter();
  const pathname = usePathname();
  const profile = useUserStore((s) => s.profile);
  
  const { data: streak } = useStreakQuery();
  const { isPopupOpen, setPopupOpen } = useStreakStore(
    useShallow((s) => ({
      isPopupOpen: s.isPopupOpen,
      setPopupOpen: s.setPopupOpen,
    }))
  );

  // The bell. Read state lives on the server; the badge is polled
  // (useUnreadCountQuery) and the list is only fetched once the bell opens.
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const { data: unreadCount = 0 } = useUnreadCountQuery();
  const notificationList = useNotificationsListQuery(isNotificationOpen);
  const markRead = useMarkNotificationsRead();
  const markAllRead = useMarkAllNotificationsRead();
  const notifications = useMemo<NotificationItem[]>(
    () =>
      flattenPages(notificationList.data).map((raw) => ({
        id: raw.id,
        subject: raw.subject,
        content: raw.content,
        createdAt: raw.created_at,
        type: raw.type,
        link: raw.link ?? null,
        isRead: raw.isRead ?? false,
      })),
    [notificationList.data]
  );
  // More unread than last time: something new arrived, so the list is out of date.
  const lastUnread = useRef<number | null>(null);
  useEffect(() => {
    if (lastUnread.current !== null && unreadCount > lastUnread.current) void listMayHaveChanged();
    lastUnread.current = unreadCount;
  }, [unreadCount]);
  const handleMarkAsRead = useCallback((id: string) => markRead.mutate([id]), [markRead]);
  const handleMarkAllAsRead = useCallback(() => markAllRead.mutate(), [markAllRead]);

  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [isGoalOpen, setIsGoalOpen] = useState(false);
  const prevQuestionsToday = useRef<number | null>(null);

  useEffect(() => {
    if (!profile?.id) return;

    if (streak) {
      const currQuestions = streak.questionsToday || 0;
      const prevQuestions = prevQuestionsToday.current;

      // 🔥 ONLY show popup if we observe the transition from 0 to > 0 during THIS session.
      // This prevents it from showing multiple times if you switch to a laptop after solving on mobile.
      if (prevQuestions === 0 && currQuestions > 0) {
        setPopupOpen(true);
      }

      // Update ref for the next state change
      prevQuestionsToday.current = currQuestions;
    }
  }, [streak, profile?.id, setPopupOpen]);

  const pageTitle = useMemo(() => getPageTitle(pathname), [pathname]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleForward = useCallback(() => {
    router.forward();
  }, [router]);

  // Enable/disable the arrows like the original in-app history stack did: the
  // Navigation API knows whether there's an in-site entry behind/ahead of us.
  // Browsers without it fall back to history.length and an always-enabled
  // forward arrow (router.forward() is a harmless no-op with nothing ahead).
  useEffect(() => {
    const nav = (window as unknown as { navigation?: NavigationLike }).navigation;
    const update = () => {
      setCanGoBack(nav ? nav.canGoBack : window.history.length > 1);
      setCanGoForward(nav ? nav.canGoForward : true);
    };
    update();
    nav?.addEventListener("currententrychange", update);
    return () => nav?.removeEventListener("currententrychange", update);
  }, [pathname]);

  useEffect(() => {
    const handleKeyboard = (e: KeyboardEvent) => {
      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        handleBack();
      }
      if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault();
        handleForward();
      }
    };
    window.addEventListener("keydown", handleKeyboard);
    return () => window.removeEventListener("keydown", handleKeyboard);
  }, [handleBack, handleForward]);

  // 🔥 LEETCODE LOGIC: Streak is only colored/filled if the user HAS SOLVED something TODAY.
  const currentStreak = streak?.currentStreak || 0;
  const hasCompletedToday = (streak?.questionsToday || 0) > 0;
  const streakColorClass = hasCompletedToday ? styles.streakActive : styles.streakDefault;

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <button
          type="button"
          className={`${styles.sidebarToggle} ${isSidebarToggled ? styles.toggled : ""}`}
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
          data-title="Toggle sidebar"
        >
          <PiSidebar size={18} />
        </button>

        <div className={styles.navArrows}>
          <button
            type="button"
            className={`${styles.iconButton} ${canGoBack ? styles.iconButtonActive : styles.iconButtonDisabled}`}
            onClick={handleBack}
            disabled={!canGoBack}
            data-title="Go back (Alt + ←)"
            aria-label="Go back"
          >
            <IoChevronBack size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.iconButton} ${canGoForward ? styles.iconButtonActive : styles.iconButtonDisabled}`}
            onClick={handleForward}
            disabled={!canGoForward}
            data-title="Go forward (Alt + →)"
            aria-label="Go forward"
          >
            <IoChevronForward size={16} aria-hidden="true" />
          </button>
        </div>

        {pageTitle && (
          <div className={styles.pageTitle}>
            <span>{pageTitle}</span>
          </div>
        )}
      </div>

      <div className={styles.rightSection}>
        <button
          type="button"
          className={`${styles.streakItem} ${streakColorClass}`}
          data-title={`Max Streak: ${streak?.maxStreak || 0}`}
          aria-label={`Current streak ${currentStreak} days, best ${streak?.maxStreak || 0}`}
        >
          <span className={styles.streakText}>{currentStreak}</span>
          {/* 🔥 Swaps between a solid icon and an outline icon based on today's status */}
          {hasCompletedToday ? (
            <PiFireFill size={18} className={styles.streakIcon} aria-hidden="true" />
          ) : (
            <PiFire size={18} className={styles.streakIcon} aria-hidden="true" />
          )}
        </button>

        <DailyGoalPopup
          isOpen={isGoalOpen}
          onOpenChange={setIsGoalOpen}
          trigger={
            <button
              id="daily-goal-btn"
              type="button"
              className={styles.iconButton}
              data-title="Daily Goals"
              aria-label="Daily goals"
            >
              <FiTarget size={16} aria-hidden="true" />
            </button>
          }
        />

        <a
          href={DISCORD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.iconButton}
          data-title="Join Discord"
          aria-label="Join our Discord (opens in a new tab)"
        >
          <PiDiscordLogo size={18} aria-hidden="true" />
        </a>

        <a
          href="https://timer.jeearchive.com"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.iconButton}
          data-title="Timer App"
          aria-label="Open timer app (opens in a new tab)"
        >
          <IoTimeOutline size={18} aria-hidden="true" />
        </a>

        <button
          type="button"
          className={`${styles.iconButton} ${styles.comingSoon}`}
          data-title="Calendar (Coming Soon)"
          onClick={(e) => e.preventDefault()}
          aria-label="Calendar (coming soon)"
          aria-disabled="true"
        >
          <IoCalendarOutline size={16} aria-hidden="true" />
        </button>

        <NotificationPopup
          isOpen={isNotificationOpen}
          onOpenChange={setIsNotificationOpen}
          notifications={notifications}
          unreadCount={unreadCount}
          status={notificationList.isPending ? "loading" : notificationList.isError && notifications.length === 0 ? "error" : "ready"}
          onRetry={() => void notificationList.refetch()}
          hasMore={!!notificationList.hasNextPage}
          loadingMore={notificationList.isFetchingNextPage}
          onLoadMore={() => void notificationList.fetchNextPage()}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
          trigger={
            <button
              id="notification-bell-btn"
              type="button"
              className={styles.iconButton}
              data-title="Notifications"
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
            >
              <FiBell size={16} aria-hidden="true" />
              {unreadCount > 0 && (
                <span className={styles.unreadBadge} aria-hidden="true">{unreadCount > 99 ? "99+" : unreadCount}</span>
              )}
            </button>
          }
        />
      </div>

      <StreakPopup 
        isOpen={isPopupOpen} 
        onClose={() => setPopupOpen(false)} 
        streakCount={currentStreak} 
      />

    </header>
  );
};

export default Header;