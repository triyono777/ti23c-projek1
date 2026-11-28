import { describe, expect, it } from "vitest";
import {
  computeTaskSummary,
  filterAndSortTasks,
  type FilterableTask,
} from "@/lib/task-filter";

const now = new Date("2026-11-28T10:00:00.000Z");

const sampleTasks: FilterableTask[] = [
  {
    id: "1",
    courseId: "c1",
    title: "Makalah Basis Data",
    deadline: "2026-11-27T10:00:00.000Z", // overdue
    priority: "MEDIUM",
    status: "TODO",
  },
  {
    id: "2",
    courseId: "c2",
    title: "Quiz Algoritma",
    deadline: "2026-11-29T08:00:00.000Z", // within 24h
    priority: "HIGH",
    status: "IN_PROGRESS",
  },
  {
    id: "3",
    courseId: "c1",
    title: "Project Web",
    deadline: "2026-12-05T10:00:00.000Z", // future > 24h
    priority: "LOW",
    status: "TODO",
  },
  {
    id: "4",
    courseId: "c2",
    title: "Tugas Selesai",
    deadline: "2026-11-26T10:00:00.000Z", // past but DONE
    priority: "HIGH",
    status: "DONE",
  },
];

describe("task-filter", () => {
  it("computes summary counts accurately", () => {
    const summary = computeTaskSummary(sampleTasks, now);
    expect(summary).toEqual({
      totalActive: 3,
      dueWithin24h: 1,
      overdue: 1,
      done: 1,
    });
  });

  it("filters by course, status, priority, and search query", () => {
    const byCourse = filterAndSortTasks(sampleTasks, {
      courseId: "c1",
      status: "ALL",
      priority: "ALL",
      search: "",
      sortBy: "DEADLINE_ASC",
    });
    expect(byCourse.map((t) => t.id)).toEqual(["1", "3"]);

    const bySearch = filterAndSortTasks(sampleTasks, {
      courseId: "ALL",
      status: "ALL",
      priority: "ALL",
      search: "algoritma",
      sortBy: "DEADLINE_ASC",
    });
    expect(bySearch.map((t) => t.id)).toEqual(["2"]);

    const byPriorityAndStatus = filterAndSortTasks(sampleTasks, {
      courseId: "ALL",
      status: "IN_PROGRESS",
      priority: "HIGH",
      search: "",
      sortBy: "DEADLINE_ASC",
    });
    expect(byPriorityAndStatus.map((t) => t.id)).toEqual(["2"]);
  });

  it("sorts active tasks by priority desc while keeping DONE at bottom", () => {
    const sorted = filterAndSortTasks(sampleTasks, {
      courseId: "ALL",
      status: "ALL",
      priority: "ALL",
      search: "",
      sortBy: "PRIORITY_DESC",
    });

    expect(sorted.map((t) => t.id)).toEqual(["2", "1", "3", "4"]);
  });
});
