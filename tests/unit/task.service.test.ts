import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  InvalidCourseOwnershipError,
  TaskNotFoundError,
  createTask,
  deleteTask,
  listTasksByUser,
  updateTask,
} from "@/services/task.service";

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    course: {
      findFirst: vi.fn(),
    },
    task: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

describe("task.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists active tasks before DONE tasks while preserving deadline asc", async () => {
    const now = new Date();
    mockPrisma.task.findMany.mockResolvedValue([
      {
        id: "t-done",
        courseId: "c1",
        title: "Sudah Selesai",
        description: null,
        referenceUrl: null,
        deadline: new Date("2026-11-29T10:00:00Z"),
        priority: "LOW",
        status: "DONE",
        createdAt: now,
        updatedAt: now,
        course: { name: "Basis Data", color: "#3B82F6" },
      },
      {
        id: "t-todo",
        courseId: "c1",
        title: "Belum Selesai",
        description: null,
        referenceUrl: null,
        deadline: new Date("2026-11-30T10:00:00Z"),
        priority: "HIGH",
        status: "TODO",
        createdAt: now,
        updatedAt: now,
        course: { name: "Basis Data", color: "#3B82F6" },
      },
    ]);

    const result = await listTasksByUser("u1");
    expect(result.map((t) => t.id)).toEqual(["t-todo", "t-done"]);
  });

  it("rejects creating task under a course not owned by user", async () => {
    mockPrisma.course.findFirst.mockResolvedValue(null);

    await expect(
      createTask("u1", {
        title: "Tugas 1",
        courseId: "other-course",
        deadline: "2026-12-01T10:00:00.000Z",
        priority: "MEDIUM",
        status: "TODO",
        description: null,
        referenceUrl: null,
      })
    ).rejects.toThrow(InvalidCourseOwnershipError);
  });

  it("throws TaskNotFoundError when updating or deleting task of another user", async () => {
    mockPrisma.task.findFirst.mockResolvedValue(null);

    await expect(
      updateTask("u2", "t1", { status: "DONE" })
    ).rejects.toThrow(TaskNotFoundError);

    await expect(deleteTask("u2", "t1")).rejects.toThrow(TaskNotFoundError);
  });
});
