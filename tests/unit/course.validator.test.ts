import { describe, expect, it } from "vitest";
import {
  createCourseSchema,
  updateCourseSchema,
} from "@/validators/course.validator";

describe("course.validator", () => {
  describe("createCourseSchema", () => {
    it("accepts valid course with default color", () => {
      const result = createCourseSchema.safeParse({
        name: "  Basis Data  ",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe("Basis Data");
        expect(result.data.color).toBe("#3B82F6");
      }
    });

    it("rejects empty name or invalid hex color", () => {
      expect(createCourseSchema.safeParse({ name: "" }).success).toBe(false);
      expect(
        createCourseSchema.safeParse({ name: "Algoritma", color: "blue" })
          .success
      ).toBe(false);
    });
  });

  describe("updateCourseSchema", () => {
    it("accepts partial update with name or color", () => {
      expect(updateCourseSchema.safeParse({ name: "Kalkulus II" }).success).toBe(
        true
      );
      expect(updateCourseSchema.safeParse({ color: "#10B981" }).success).toBe(
        true
      );
    });

    it("rejects empty object update", () => {
      expect(updateCourseSchema.safeParse({}).success).toBe(false);
    });
  });
});
