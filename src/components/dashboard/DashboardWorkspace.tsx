"use client";

import { useState } from "react";
import {
  CourseManager,
  type CourseItem,
} from "@/components/courses/CourseManager";
import { TaskManager, type TaskItem } from "@/components/tasks/TaskManager";

interface DashboardWorkspaceProps {
  initialCourses: CourseItem[];
  initialTasks: TaskItem[];
  timezone?: string;
}

export function DashboardWorkspace({
  initialCourses,
  initialTasks,
  timezone,
}: DashboardWorkspaceProps) {
  const [courses, setCourses] = useState<CourseItem[]>(initialCourses);

  function handleTaskCountDelta(courseId: string, delta: number) {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? { ...c, taskCount: Math.max(0, c.taskCount + delta) }
          : c
      )
    );
  }

  return (
    <div className="space-y-6">
      <TaskManager
        courses={courses}
        initialTasks={initialTasks}
        timezone={timezone}
        onTaskCountDelta={handleTaskCountDelta}
      />

      <CourseManager
        initialCourses={courses}
        onCoursesChange={setCourses}
      />
    </div>
  );
}
