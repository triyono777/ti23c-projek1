import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "@/validators/auth.validator";

describe("auth.validator", () => {
  describe("registerSchema", () => {
    it("accepts valid registration data and normalizes email", () => {
      const result = registerSchema.safeParse({
        name: "  Budi Santoso  ",
        email: "  BUDI@Kampus.AC.ID ",
        password: "password123",
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe("Budi Santoso");
        expect(result.data.email).toBe("budi@kampus.ac.id");
      }
    });

    it("rejects password shorter than 8 characters", () => {
      const result = registerSchema.safeParse({
        name: "Budi",
        email: "budi@kampus.ac.id",
        password: "short",
      });

      expect(result.success).toBe(false);
    });

    it("rejects invalid email format", () => {
      const result = registerSchema.safeParse({
        name: "Budi",
        email: "not-an-email",
        password: "password123",
      });

      expect(result.success).toBe(false);
    });
  });

  describe("loginSchema", () => {
    it("accepts valid login credentials", () => {
      const result = loginSchema.safeParse({
        email: "budi@kampus.ac.id",
        password: "password123",
      });

      expect(result.success).toBe(true);
    });

    it("rejects empty password", () => {
      const result = loginSchema.safeParse({
        email: "budi@kampus.ac.id",
        password: "",
      });

      expect(result.success).toBe(false);
    });
  });
});
