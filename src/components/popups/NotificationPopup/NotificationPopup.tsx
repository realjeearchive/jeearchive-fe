"use client";

import React, { useState } from "react";
import Link from "next/link";
import * as Popover from "@radix-ui/react-popover";
import styles from "./NotificationPopup.module.css";
import { FiAlertTriangle, FiArrowRight, FiBell, FiInfo, FiStar, FiVolume2 } from "react-icons/fi";
import { formatFullTime, formatRelativeTime } from "@/lib/relativeTime";

export interface NotificationItem {
  id: string;
  subject: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  /** Announcement | Update | TechnicalGlitch | Review */
  type?: string;
  /** A path on this site, e.g. /dashboard */
  link?: string | null;
}

interface NotificationPopupProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
  notifications: NotificationItem[];
  unreadCount: number;
  status: "loading" | "error" | "ready";
  onRetry: () => void;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
}

const TYPE_META: Record<string, { label: string; Icon: React.ComponentType<{ size?: number; "aria-hidden"?: boolean }> }> = {
  Announcement: { label: "Announcement", Icon: FiVolume2 },
  Update: { label: "Update", Icon: FiInfo },
  TechnicalGlitch: { label: "Technical issue", Icon: FiAlertTriangle },
  Review: { label: "Review", Icon: FiStar },
};

/** Longer than about three lines in the panel: cut short with "Show more". */
export const isLongContent = (text: string) => text.length > 160 || text.split("\n").length > 3;

/** Only paths on this site become links (the backend checks this too). */
const safeLink = (link?: string | null) => (link && /^\/(?![/\\])/.test(link) ? link : null);

function NotificationRow({
  n,
  onMarkAsRead,
  onNavigate,
}: {
  n: NotificationItem;
  onMarkAsRead: (id: string) => void;
  onNavigate: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const meta = TYPE_META[n.type ?? ""] ?? TYPE_META.Update;
  const long = isLongContent(n.content);
  const link = safeLink(n.link);
  const read = () => {
    if (!n.isRead) onMarkAsRead(n.id);
  };

  return (
    <li
      className={`${styles.notificationItem} ${!n.isRead ? styles.unread : ""}`}
      // Clicking anywhere on an unread notification marks it read (the
      // buttons below do it for keyboard users).
      onClick={read}
    >
      <div className={styles.itemHeader}>
        {!n.isRead && <span className="sr-only">Unread. </span>}
        <span className={styles.typeIcon} title={meta.label}>
          <meta.Icon size={13} aria-hidden={true} />
        </span>
        <span className={styles.itemSubject}>{n.subject}</span>
        <time className={styles.itemTime} dateTime={n.createdAt} title={formatFullTime(n.createdAt)}>
          {formatRelativeTime(n.createdAt)}
        </time>
      </div>

      <p className={`${styles.itemContent} ${long && !expanded ? styles.clamped : ""}`}>{n.content}</p>

      {(long || link || !n.isRead) && (
        <div className={styles.itemActions}>
          {long && (
            <button type="button" className={styles.actionBtn} aria-expanded={expanded} onClick={() => setExpanded((e) => !e)}>
              {expanded ? "Show less" : "Show more"}
            </button>
          )}
          {link && (
            <Link
              href={link}
              className={styles.openLink}
              onClick={(e) => {
                e.stopPropagation();
                read();
                onNavigate();
              }}
            >
              Open <FiArrowRight size={12} aria-hidden="true" />
            </Link>
          )}
          {!n.isRead && (
            <button
              type="button"
              className={`${styles.actionBtn} ${styles.markReadBtn}`}
              onClick={(e) => {
                e.stopPropagation();
                read();
              }}
            >
              Mark as read
            </button>
          )}
        </div>
      )}

      {!n.isRead && <span className={styles.unreadDot} aria-hidden="true" />}
    </li>
  );
}

export const NotificationPopup: React.FC<NotificationPopupProps> = ({
  isOpen,
  onOpenChange,
  trigger,
  notifications,
  unreadCount,
  status,
  onRetry,
  hasMore,
  loadingMore,
  onLoadMore,
  onMarkAsRead,
  onMarkAllAsRead,
}) => {
  const anyUnread = unreadCount > 0 || notifications.some((n) => !n.isRead);

  return (
    <Popover.Root open={isOpen} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className={`${styles.popupContainer} app-portal`} align="end" sideOffset={12} aria-label="Notifications">
          <div className={styles.header}>
            <h3 className={styles.title}>Notifications</h3>
            {anyUnread && status === "ready" && (
              <button type="button" className={styles.markAllBtn} onClick={onMarkAllAsRead}>
                Mark all as read
              </button>
            )}
          </div>

          <div className={styles.listContainer}>
            {status === "loading" ? (
              <div className={styles.emptyState} role="status">
                <p>Loading notifications…</p>
              </div>
            ) : status === "error" ? (
              <div className={styles.emptyState} role="alert">
                <p>Couldn&apos;t load notifications.</p>
                <button type="button" className={styles.actionBtn} onClick={onRetry}>
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className={styles.emptyState}>
                <FiBell size={24} className={styles.emptyIcon} />
                <p>No notifications yet</p>
              </div>
            ) : (
              <>
                <ul className={styles.list}>
                  {notifications.map((n) => (
                    <NotificationRow key={n.id} n={n} onMarkAsRead={onMarkAsRead} onNavigate={() => onOpenChange(false)} />
                  ))}
                </ul>
                {hasMore && (
                  <button type="button" className={styles.loadMoreBtn} onClick={onLoadMore} disabled={loadingMore}>
                    {loadingMore ? "Loading…" : "Load more"}
                  </button>
                )}
              </>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};
