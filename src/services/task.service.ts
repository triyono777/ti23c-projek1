import { prisma } from "@/lib/prisma";
import type {
  CreateTaskInput,
  TaskPriorityValue,
  TaskStatusValue,
  UpdateTaskInput,
} from "@/validators/task.validator";

export interface TaskDTO {
  id: string;
  courseId: string;
  courseName: string;
  courseColor: string;
  title: string;
  description: string | null;
  referenceUrl: string | null;
  deadline: Date;
  priority: TaskPriorityValue;
  status: TaskStatusValue;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListTasksFilter {
  courseId?: string;
  status?: TaskStatusValue;
  priority?: TaskPriorityValue;
  search?: string;
}

export class TaskNotFoundError extends Error {
  constructor() {
    super("Tugas tidak ditemukan");
    this.name = "TaskNotFoundError";
  }
}

export class InvalidCourseOwnershipError extends Error {
  constructor() {
    super("Mata kuliah tidak ditemukan atau bukan milik Anda");
    this.name = "InvalidCourseOwnershipError";
  }
}

function toTaskDTO(task: {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  referenceUrl: string | null;
  deadline: Date;
  priority: TaskPriorityValue;
  status: TaskStatusValue;
  createdAt: Date;
  updatedAt: Date;
  course: { name: string; color: string };
}): TaskDTO {
  return {
    id: task.id,
    courseId: task.courseId,
    courseName: task.course.name,
    courseColor: task.course.color,
    title: task.title,
    description: task.description,
    referenceUrl: task.referenceUrl,
    deadline: task.deadline,
    priority: task.priority,
    status: task.status,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

export async function listTasksByUser(
  userId: string,
  filter: ListTasksFilter = {}
): Promise<TaskDTO[]> {
  const tasks = await prisma.task.findMany({
    where: {
      userId,
      ...(filter.courseId ? { courseId: filter.courseId } : {}),
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.priority ? { priority: filter.priority } : {}),
      ...(filter.search
        ? { title: { contains: filter.search } }
        : {}),
    },
    orderBy: [{ deadline: "asc" }],
    include: {
      course: {
        select: { name: true, color: true },
      },
    },
  });

  // Keep unfinished tasks (TODO, IN_PROGRESS) before DONE tasks while preserving deadline asc order
  const active: typeof tasks = [];
  const completed: typeof tasks = [];
  for (const t of tasks) {
    if (t.status === "DONE") {
      completed.push(t);
    } else {
      active.push(t);
    }
  }

  return [...active, ...completed].map(toTaskDTO);
}

export async function createTask(
  userId: string,
  input: CreateTaskInput
): Promise<TaskDTO> {
  const course = await prisma.course.findFirst({
    where: { id: input.courseId, userId },
    select: { id: true },
  });

  if (!course) {
    throw new InvalidCourseOwnershipError();
  }

  const task = await prisma.task.create({
    data: {
      userId,
      courseId: input.courseId,
      title: input.title,
      description: input.description ?? null,
      referenceUrl: input.referenceUrl ?? null,
      deadline: new Date(input.deadline),
      priority: input.priority,
      status: input.status,
    },
    include: {
      course: {
        select: { name: true, color: true },
      },
    },
  });

  return toTaskDTO(task);
}

export async function updateTask(
  userId: string,
  taskId: string,
  input: UpdateTaskInput
): Promise<TaskDTO> {
  const existing = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: { id: true },
  });

  if (!existing) {
    throw new TaskNotFoundError();
  }

  if (input.courseId !== undefined) {
    const course = await prisma.course.findFirst({
      where: { id: input.courseId, userId },
      select: { id: true },
    });
    if (!course) {
      throw new InvalidCourseOwnershipError();
    }
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.courseId !== undefined ? { courseId: input.courseId } : {}),
      ...(input.deadline !== undefined
        ? { deadline: new Date(input.deadline) }
        : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      ...(input.referenceUrl !== undefined
        ? { referenceUrl: input.referenceUrl }
        : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
    },
    include: {
      course: {
        select: { name: true, color: true },
      },
    },
  });

  return toTaskDTO(updated);
}

export async function deleteTask(
  userId: string,
  taskId: string
): Promise<void> {
  const existing = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: { id: true },
  });

  if (!existing) {
    throw new TaskNotFoundError();
  }

  await prisma.task.delete({
    where: { id: taskId },
  });
}
