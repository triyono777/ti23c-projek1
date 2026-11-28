import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CourseHasTasksError,
  CourseNotFoundError,
  createCourse,
  deleteCourse,
  listCoursesByUser,
  updateCourse,
} from "@/services/course.service";

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    course: {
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

describe("course.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists courses filtered by userId with taskCount", async () => {
    const now = new Date();
    mockPrisma.course.findMany.mockResolvedValue([
      {
        id: "c1",
        userId: "u1",
        name: "Basis Data",
        color: "#3B82F6",
        createdAt: now,
        updatedAt: now,
        _count: { tasks: 3 },
      },
    ]);

    const result = await listCoursesByUser("u1");
    expect(mockPrisma.course.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "u1" },
      })
    );
    expect(result[0]?.taskCount).toBe(3);
  });

  it("creates course for user", async () => {
    const now = new Date();
    mockPrisma.course.create.mockResolvedValue({
      id: "c1",
      userId: "u1",
      name: "Pemrograman Web",
      color: "#10B981",
      createdAt: now,
      updatedAt: now,
      _count: { tasks: 0 },
    });

    const result = await createCourse("u1", {
      name: "Pemrograman Web",
      color: "#10B981",
    });

    expect(result.name).toBe("Pemrograman Web");
    expect(result.color).toBe("#10B981");
    expect(result.taskCount).toBe(0);
  });

  it("throws CourseNotFoundError when updating course owned by another user", async () => {
    mockPrisma.course.findFirst.mockResolvedValue(null);

    await expect(
      updateCourse("u2", "c1", { name: "Hacked" })
    ).rejects.toThrow(CourseNotFoundError);
  });

  it("requires confirmation before deleting course with existing tasks", async () => {
    mockPrisma.course.findFirst.mockResolvedValue({
      id: "c1",
      userId: "u1",
      _count: { tasks: 2 },
    });

    await expect(deleteCourse("u1", "c1", false)).rejects.toThrow(
      CourseHasTasksError
    );
    expect(mockPrisma.course.delete).not.toHaveBeenCalled();

    await deleteCourse("u1", "c1", true);
    expect(mockPrisma.course.delete).toHaveBeenCalledWith({
      where: { id: "c1" },
    });
  });
});
