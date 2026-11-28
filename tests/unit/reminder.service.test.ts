import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  NotificationNotFoundError,
  REMINDER_H1_TYPE,
  markNotificationAsRead,
  processH1Reminders,
} from "@/services/reminder.service";

const { mockPrisma, mockSendReminderEmail } = vi.hoisted(() => ({
  mockPrisma: {
    task: {
      findMany: vi.fn(),
    },
    notification: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
  },
  mockSendReminderEmail: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

vi.mock("@/lib/mailer", () => ({
  sendReminderEmail: mockSendReminderEmail,
}));

describe("reminder.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates H-1 notification and sends email for due unfinished tasks", async () => {
    const now = new Date("2026-11-28T10:00:00.000Z");
    const deadline = new Date("2026-11-29T08:00:00.000Z");

    mockPrisma.task.findMany.mockResolvedValue([
      {
        id: "t1",
        userId: "u1",
        title: "Laporan Jaringan",
        deadline,
        user: {
          id: "u1",
          name: "Budi",
          email: "budi@kampus.ac.id",
          timezone: "Asia/Jakarta",
        },
        course: { name: "Jaringan Komputer" },
      },
    ]);
    mockPrisma.notification.create.mockResolvedValue({ id: "n1" });
    mockSendReminderEmail.mockResolvedValue({ delivered: true, channel: "log" });

    const summary = await processH1Reminders(now);

    expect(summary).toEqual({
      checked: 1,
      created: 1,
      emailed: 1,
      skippedDuplicate: 0,
      failed: 0,
    });
    expect(mockPrisma.notification.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: "u1",
          taskId: "t1",
          type: REMINDER_H1_TYPE,
        }),
      })
    );
    expect(mockSendReminderEmail).toHaveBeenCalledTimes(1);
  });

  it("handles P2002 duplicate constraint idempotently without sending email twice", async () => {
    const now = new Date("2026-11-28T10:00:00.000Z");
    mockPrisma.task.findMany.mockResolvedValue([
      {
        id: "t1",
        userId: "u1",
        title: "Laporan Jaringan",
        deadline: new Date("2026-11-29T08:00:00.000Z"),
        user: {
          id: "u1",
          name: "Budi",
          email: "budi@kampus.ac.id",
          timezone: "Asia/Jakarta",
        },
        course: { name: "Jaringan Komputer" },
      },
    ]);
    mockPrisma.notification.create.mockRejectedValue({ code: "P2002" });

    const summary = await processH1Reminders(now);

    expect(summary).toEqual({
      checked: 1,
      created: 0,
      emailed: 0,
      skippedDuplicate: 1,
      failed: 0,
    });
    expect(mockSendReminderEmail).not.toHaveBeenCalled();
  });

  it("throws NotificationNotFoundError when marking another user's notification", async () => {
    mockPrisma.notification.findFirst.mockResolvedValue(null);

    await expect(markNotificationAsRead("u2", "n1")).rejects.toThrow(
      NotificationNotFoundError
    );
  });
});
