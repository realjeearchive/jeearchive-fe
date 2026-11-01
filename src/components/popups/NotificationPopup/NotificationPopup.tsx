"use client";

import React from "react";
import * as Popover from "@radix-ui/react-popover";
import styles from "./NotificationPopup.module.css";
import { FiBell } from "react-icons/fi";
import { formatDate } from "@/lib/formatDate";

export interface NotificationItem {
  id: string;
  subject: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationPopupProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
}

export const NotificationPopup: React.FC<NotificationPopupProps> = ({
  isOpen,
  onOpenChange,
  trigger,
  notifications,
  onMarkAsRead,
}) => {
  return (
    <Popover.Root open={isOpen} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className={styles.popupContainer} align="end" sideOffset={8} aria-label="Notifications">
          <div className={styles.header}>
            <h3 className={styles.title}>Notifications</h3>
            {notifications.some(n => !n.isRead) && (
              <button
                type="button"
                className={styles.markAllBtn}
                onClick={() => notifications.forEach(n => !n.isRead && onMarkAsRead(n.id))}
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className={styles.listContainer}>
            {notifications.length === 0 ? (
              <div className={styles.emptyState}>
                <FiBell size={24} className={styles.emptyIcon} />
                <p>No new notifications</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  type="button"
                  key={notification.id}
                  className={`${styles.notificationItem} ${!notification.isRead ? styles.unread : ''}`}
                  onClick={() => {
                    if (!notification.isRead) onMarkAsRead(notification.id);
                  }}
                >
                  <div className={styles.itemHeader}>
                    <span className={styles.itemSubject}>{notification.subject}</span>
                    <span className={styles.itemTime}>
                      {formatDate(notification.createdAt, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <p className={styles.itemContent}>{notification.content}</p>

                  {!notification.isRead && <div className={styles.unreadDot} />}
                </button>
              ))
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};
