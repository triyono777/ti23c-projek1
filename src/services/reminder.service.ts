import { formatDeadlineLocal } from "@/lib/date";
import { sendReminderEmail } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";

export const REMINDER_H1_TYPE = "REMINDER_H1";
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export interface NotificationDTO {
  id: string;
  taskId: string;
  type: string;
  message: string;
  isRead: boolean;
  sentAt: Date;
}

export interface ProcessRemindersResult {
  checked: number;
  created: number;
  emailed: number;
  skippedDuplicate: number;
  failed: number;
}

export class NotificationNotFoundError extends Error {
  constructor() {
    super("Notifikasi tidak ditemukan");
    this.name = "NotificationNotFoundError";
  }
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export async function processH1Reminders(
  now: Date = new Date()
): Promise<ProcessRemindersResult> {
  const windowEnd = new Date(now.getTime() + TWENTY_FOUR_HOURS_MS);

  const dueTasks = await prisma.task.findMany({
    where: {
      status: { in: ["TODO", "IN_PROGRESS"] },
      deadline: {
        gt: now,
        lte: windowEnd,
      },
      notifications: {
        none: {
          type: REMINDER_H1_TYPE,
        },
      },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          timezone: true,
        },
      },
      course: {
        select: {
          name: true,
        },
      },
    },
  });

  const result: ProcessRemindersResult = {
    checked: dueTasks.length,
    created: 0,
    emailed: 0,
    skippedDuplicate: 0,
    failed: 0,
  };

  for (const task of dueTasks) {
    const formattedDeadline = formatDeadlineLocal(
      task.deadline,
      task.user.timezone
    );
    const message = `Pengingat H-1: "${task.title}" (${task.course.name}) jatuh tempo pada ${formattedDeadline}.`;

    try {
      await prisma.notification.create({
        data: {
          userId: task.userId,
          taskId: task.id,
          type: REMINDER_H1_TYPE,
          message,
          sentAt: now,
        },
      });
      result.created += 1;
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        result.skippedDuplicate += 1;
        continue;
      }
      result.failed += 1;
      console.error("Failed creating notification for task:", task.id, error);
      continue;
    }

    try {
      await sendReminderEmail({
        to: task.user.email,
        studentName: task.user.name,
        taskTitle: task.title,
        courseName: task.course.name,
        formattedDeadline,
      });
      result.emailed += 1;
    } catch (error) {
      result.failed += 1;
      console.error("Failed sending reminder email for task:", task.id, error);
    }
  }

  return result;
}

export async function listNotificationsByUser(
  userId: string
): Promise<NotificationDTO[]> {
  const items = await prisma.notification.findMany({
    where: { userId },
    orderBy: { sentAt: "desc" },
    take: 30,
    select: {
      id: true,
      taskId: true,
      type: true,
      message: true,
      isRead: true,
      sentAt: true,
    },
  });

  return items;
}

export async function markNotificationAsRead(
  userId: string,
  notificationId: string
): Promise<NotificationDTO> {
  const existing = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
    select: { id: true },
  });

  if (!existing) {
    throw new NotificationNotFoundError();
  }

  return prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
    select: {
      id: true,
      taskId: true,
      type: true,
      message: true,
      isRead: true,
      sentAt: true,
    },
  });
}

export async function markAllNotificationsAsRead(
  userId: string
): Promise<number> {
  const updated = await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });

  return updated.count;
}
