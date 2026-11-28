import { isTaskOverdue } from "@/lib/date";
import type {
  TaskPriorityValue,
  TaskStatusValue,
} from "@/validators/task.validator";

export interface FilterableTask {
  id: string;
  courseId: string;
  title: string;
  deadline: string | Date;
  priority: TaskPriorityValue;
  status: TaskStatusValue;
}

export type TaskSortOption = "DEADLINE_ASC" | "PRIORITY_DESC";

export interface TaskFilterCriteria {
  courseId: string;
  status: "ALL" | TaskStatusValue;
  priority: "ALL" | TaskPriorityValue;
  search: string;
  sortBy: TaskSortOption;
}

export interface TaskSummary {
  totalActive: number;
  dueWithin24h: number;
  overdue: number;
  done: number;
}

const PRIORITY_WEIGHT: Record<TaskPriorityValue, number> = {
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

export function computeTaskSummary(
  tasks: FilterableTask[],
  now: Date = new Date()
): TaskSummary {
  let totalActive = 0;
  let dueWithin24h = 0;
  let overdue = 0;
  let done = 0;

  const next24hMs = now.getTime() + 24 * 60 * 60 * 1000;

  for (const task of tasks) {
    if (task.status === "DONE") {
      done += 1;
      continue;
    }

    totalActive += 1;
    const deadlineMs = new Date(task.deadline).getTime();
    if (isTaskOverdue(task.deadline, task.status, now)) {
      overdue += 1;
    } else if (deadlineMs <= next24hMs) {
      dueWithin24h += 1;
    }
  }

  return { totalActive, dueWithin24h, overdue, done };
}

export function filterAndSortTasks<T extends FilterableTask>(
  tasks: T[],
  criteria: TaskFilterCriteria
): T[] {
  const normalizedSearch = criteria.search.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (criteria.courseId !== "ALL" && task.courseId !== criteria.courseId) {
      return false;
    }
    if (criteria.status !== "ALL" && task.status !== criteria.status) {
      return false;
    }
    if (criteria.priority !== "ALL" && task.priority !== criteria.priority) {
      return false;
    }
    if (
      normalizedSearch.length > 0 &&
      !task.title.toLowerCase().includes(normalizedSearch)
    ) {
      return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    const aDone = a.status === "DONE" ? 1 : 0;
    const bDone = b.status === "DONE" ? 1 : 0;
    if (aDone !== bDone) {
      return aDone - bDone;
    }

    if (criteria.sortBy === "PRIORITY_DESC") {
      const pDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (pDiff !== 0) return pDiff;
    }

    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });
}
