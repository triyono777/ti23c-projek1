import { prisma } from "@/lib/prisma";
import type {
  CreateCourseInput,
  UpdateCourseInput,
} from "@/validators/course.validator";

export interface CourseDTO {
  id: string;
  name: string;
  color: string;
  taskCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export class CourseNotFoundError extends Error {
  constructor() {
    super("Mata kuliah tidak ditemukan");
    this.name = "CourseNotFoundError";
  }
}

export class CourseHasTasksError extends Error {
  readonly taskCount: number;

  constructor(taskCount: number) {
    super(
      `Mata kuliah ini masih memiliki ${taskCount} tugas. Konfirmasi penghapusan diperlukan.`
    );
    this.name = "CourseHasTasksError";
    this.taskCount = taskCount;
  }
}

function toCourseDTO(course: {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
  updatedAt: Date;
  _count?: { tasks: number };
}): CourseDTO {
  return {
    id: course.id,
    name: course.name,
    color: course.color,
    taskCount: course._count?.tasks ?? 0,
    createdAt: course.createdAt,
    updatedAt: course.updatedAt,
  };
}

export async function listCoursesByUser(userId: string): Promise<CourseDTO[]> {
  const courses = await prisma.course.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { tasks: true },
      },
    },
  });

  return courses.map(toCourseDTO);
}

export async function createCourse(
  userId: string,
  input: CreateCourseInput
): Promise<CourseDTO> {
  const course = await prisma.course.create({
    data: {
      userId,
      name: input.name,
      color: input.color,
    },
    include: {
      _count: {
        select: { tasks: true },
      },
    },
  });

  return toCourseDTO(course);
}

export async function updateCourse(
  userId: string,
  courseId: string,
  input: UpdateCourseInput
): Promise<CourseDTO> {
  const existing = await prisma.course.findFirst({
    where: { id: courseId, userId },
    select: { id: true },
  });

  if (!existing) {
    throw new CourseNotFoundError();
  }

  const updated = await prisma.course.update({
    where: { id: courseId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.color !== undefined ? { color: input.color } : {}),
    },
    include: {
      _count: {
        select: { tasks: true },
      },
    },
  });

  return toCourseDTO(updated);
}

export async function deleteCourse(
  userId: string,
  courseId: string,
  confirmWithTasks = false
): Promise<void> {
  const existing = await prisma.course.findFirst({
    where: { id: courseId, userId },
    include: {
      _count: {
        select: { tasks: true },
      },
    },
  });

  if (!existing) {
    throw new CourseNotFoundError();
  }

  const taskCount = existing._count.tasks;
  if (taskCount > 0 && !confirmWithTasks) {
    throw new CourseHasTasksError(taskCount);
  }

  await prisma.course.delete({
    where: { id: courseId },
  });
}
