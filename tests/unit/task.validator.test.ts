import { describe, expect, it } from "vitest";
import { isTaskOverdue } from "@/lib/date";
import {
  createTaskSchema,
  updateTaskSchema,
} from "@/validators/task.validator";

describe("task.validator & date helpers", () => {
  describe("createTaskSchema", () => {
    it("accepts minimal required fields with defaults", () => {
      const result = createTaskSchema.safeParse({
        title: "  Laporan Praktikum  ",
        courseId: "course-1",
        deadline: "2026-12-01T10:00:00.000Z",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe("Laporan Praktikum");
        expect(result.data.priority).toBe("MEDIUM");
        expect(result.data.status).toBe("TODO");
        expect(result.data.referenceUrl).toBeUndefined();
      }
    });

    it("rejects invalid deadline or invalid reference URL", () => {
      expect(
        createTaskSchema.safeParse({
          title: "Tugas 1",
          courseId: "c1",
          deadline: "not-a-date",
        }).success
      ).toBe(false);

      expect(
        createTaskSchema.safeParse({
          title: "Tugas 1",
          courseId: "c1",
          deadline: "2026-12-01T10:00:00.000Z",
          referenceUrl: "not-a-url",
        }).success
      ).toBe(false);
    });
  });

  describe("updateTaskSchema", () => {
    it("accepts status-only update and rejects empty object", () => {
      expect(updateTaskSchema.safeParse({ status: "DONE" }).success).toBe(true);
      expect(updateTaskSchema.safeParse({}).success).toBe(false);
    });
  });

  describe("isTaskOverdue", () => {
    it("returns true for past deadline when not DONE, false when DONE or future", () => {
      const now = new Date("2026-11-28T10:00:00.000Z");
      const past = new Date("2026-11-27T10:00:00.000Z");
      const future = new Date("2026-11-29T10:00:00.000Z");

      expect(isTaskOverdue(past, "TODO", now)).toBe(true);
      expect(isTaskOverdue(past, "IN_PROGRESS", now)).toBe(true);
      expect(isTaskOverdue(past, "DONE", now)).toBe(false);
      expect(isTaskOverdue(future, "TODO", now)).toBe(false);
    });
  });
});
