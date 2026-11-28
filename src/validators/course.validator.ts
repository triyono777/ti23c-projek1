import { z } from "zod";

export const COURSE_COLORS = [
  "#3B82F6", // Blue
  "#10B981", // Emerald
  "#F59E0B", // Amber
  "#EF4444", // Red
  "#8B5CF6", // Violet
  "#EC4899", // Pink
  "#06B6D4", // Cyan
  "#64748B", // Slate
] as const;

const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;

export const createCourseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama mata kuliah wajib diisi")
    .max(100, "Nama mata kuliah maksimal 100 karakter"),
  color: z
    .string()
    .trim()
    .regex(hexColorRegex, "Format warna harus hex (contoh: #3B82F6)")
    .default("#3B82F6"),
});

export const updateCourseSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Nama mata kuliah tidak boleh kosong")
      .max(100, "Nama mata kuliah maksimal 100 karakter")
      .optional(),
    color: z
      .string()
      .trim()
      .regex(hexColorRegex, "Format warna harus hex (contoh: #3B82F6)")
      .optional(),
  })
  .refine((data) => data.name !== undefined || data.color !== undefined, {
    message: "Minimal satu field (nama atau warna) harus diisi",
  });

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
