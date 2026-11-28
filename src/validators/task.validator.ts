import { z } from "zod";

export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const;
export const TASK_STATUSES = ["TODO", "IN_PROGRESS", "DONE"] as const;

export type TaskPriorityValue = (typeof TASK_PRIORITIES)[number];
export type TaskStatusValue = (typeof TASK_STATUSES)[number];

const optionalUrlSchema = z
  .union([
    z.literal(""),
    z
      .string()
      .trim()
      .url("Format URL referensi tidak valid (gunakan http:// atau https://)"),
  ])
  .optional()
  .transform((val) => {
    if (val === undefined) return undefined;
    return val.length > 0 ? val : null;
  });

const optionalTextSchema = z
  .string()
  .trim()
  .max(2000, "Deskripsi maksimal 2000 karakter")
  .optional()
  .transform((val) => {
    if (val === undefined) return undefined;
    return val.length > 0 ? val : null;
  });

const deadlineSchema = z
  .string()
  .trim()
  .min(1, "Deadline wajib diisi")
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Format tanggal dan waktu deadline tidak valid",
  });

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul tugas wajib diisi")
    .max(150, "Judul tugas maksimal 150 karakter"),
  courseId: z.string().trim().min(1, "Mata kuliah wajib dipilih"),
  deadline: deadlineSchema,
  description: optionalTextSchema,
  referenceUrl: optionalUrlSchema,
  priority: z.enum(TASK_PRIORITIES).default("MEDIUM"),
  status: z.enum(TASK_STATUSES).default("TODO"),
});

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Judul tugas tidak boleh kosong")
      .max(150, "Judul tugas maksimal 150 karakter")
      .optional(),
    courseId: z.string().trim().min(1, "Mata kuliah wajib dipilih").optional(),
    deadline: deadlineSchema.optional(),
    description: optionalTextSchema,
    referenceUrl: optionalUrlSchema,
    priority: z.enum(TASK_PRIORITIES).optional(),
    status: z.enum(TASK_STATUSES).optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.courseId !== undefined ||
      data.deadline !== undefined ||
      data.description !== undefined ||
      data.referenceUrl !== undefined ||
      data.priority !== undefined ||
      data.status !== undefined,
    { message: "Minimal satu field harus diisi untuk memperbarui tugas" }
  );

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = Partial<{
  title: string;
  courseId: string;
  deadline: string;
  description: string | null;
  referenceUrl: string | null;
  priority: TaskPriorityValue;
  status: TaskStatusValue;
}>;
