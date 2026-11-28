"use client";

import { useState } from "react";
import { formatDeadlineLocal } from "@/lib/date";

export interface NotificationItem {
  id: string;
  taskId: string;
  type: string;
  message: string;
  isRead: boolean;
  sentAt: string;
}

interface NotificationBellProps {
  initialNotifications: NotificationItem[];
  timezone?: string;
}

export function NotificationBell({
  initialNotifications,
  timezone,
}: NotificationBellProps) {
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  async function markAsRead(id: string) {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: "PATCH",
      });
      if (!res.ok) return;
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      // Ignore network error in background read action
    }
  }

  async function markAllAsRead() {
    try {
      const res = await fetch("/api/notifications/read-all", {
        method: "POST",
      });
      if (!res.ok) return;
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // Ignore network error in background read action
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Notifikasi pengingat"
        className="relative rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
      >
        Notifikasi
        {unreadCount > 0 && (
          <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-semibold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-20 mt-2 w-80 rounded-xl border border-zinc-200 bg-white p-3 shadow-lg sm:w-96">
          <div className="mb-2 flex items-center justify-between border-b border-zinc-100 pb-2">
            <span className="text-sm font-semibold text-zinc-900">
              Pengingat Tugas
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-xs font-medium text-blue-600 hover:underline"
              >
                Tandai semua dibaca
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <p className="py-4 text-center text-xs text-zinc-500">
              Belum ada notifikasi pengingat.
            </p>
          ) : (
            <ul className="max-h-72 space-y-2 overflow-y-auto">
              {notifications.map((item) => (
                <li
                  key={item.id}
                  className={`rounded-lg border p-2.5 text-xs ${
                    item.isRead
                      ? "border-zinc-100 bg-white text-zinc-600"
                      : "border-blue-100 bg-blue-50/60 text-zinc-900"
                  }`}
                >
                  <p>{item.message}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-zinc-500">
                    <span>{formatDeadlineLocal(item.sentAt, timezone)}</span>
                    {!item.isRead && (
                      <button
                        type="button"
                        onClick={() => markAsRead(item.id)}
                        className="font-medium text-blue-600 hover:underline"
                      >
                        Tandai dibaca
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
