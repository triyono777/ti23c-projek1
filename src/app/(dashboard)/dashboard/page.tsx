import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { DashboardWorkspace } from "@/components/dashboard/DashboardWorkspace";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { getSessionFromCookies } from "@/lib/auth";
import { listCoursesByUser } from "@/services/course.service";
import { listNotificationsByUser } from "@/services/reminder.service";
import { listTasksByUser } from "@/services/task.service";

async function DashboardContent() {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  const [courses, tasks, notifications] = await Promise.all([
    listCoursesByUser(session.userId),
    listTasksByUser(session.userId),
    listNotificationsByUser(session.userId),
  ]);

  const serializedCourses = courses.map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    taskCount: c.taskCount,
  }));

  const serializedTasks = tasks.map((t) => ({
    id: t.id,
    courseId: t.courseId,
    courseName: t.courseName,
    courseColor: t.courseColor,
    title: t.title,
    description: t.description,
    referenceUrl: t.referenceUrl,
    deadline: t.deadline.toISOString(),
    priority: t.priority,
    status: t.status,
  }));

  const serializedNotifications = notifications.map((n) => ({
    id: n.id,
    taskId: n.taskId,
    type: n.type,
    message: n.message,
    isRead: n.isRead,
    sentAt: n.sentAt.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <h1 className="text-lg font-semibold text-zinc-900">
              Student Task Manager
            </h1>
            <p className="text-xs text-zinc-500">
              {session.name} ({session.email})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell
              initialNotifications={serializedNotifications}
              timezone={session.timezone}
            />
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <DashboardWorkspace
          initialCourses={serializedCourses}
          initialTasks={serializedTasks}
          timezone={session.timezone}
        />
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500">
          Memuat dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
