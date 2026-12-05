import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SneatShell } from "@/components/dashboard/SneatShell";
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
    <SneatShell
      userName={session.name}
      userEmail={session.email}
      headerActions={
        <>
          <NotificationBell
            initialNotifications={serializedNotifications}
            timezone={session.timezone}
          />
          <LogoutButton />
        </>
      }
    >
      <section
        id="ringkasan"
        aria-labelledby="dashboard-welcome-title"
        className="sneat-welcome p-5 sm:p-7"
      >
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--sneat-muted)]">
          Ringkasan Perkuliahan
        </p>
        <h1
          id="dashboard-welcome-title"
          className="mt-1.5 text-2xl font-extrabold tracking-tight text-[var(--sneat-ink)] sm:text-3xl"
        >
          Selamat datang, {session.name}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[var(--sneat-muted)]">
          Pantau tenggat tugas, atur prioritas mata kuliah, dan selesaikan
          pekerjaan tepat waktu dalam satu ruang kerja.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href="#tugas"
            className="inline-flex items-center rounded-[10px] bg-[var(--sneat-accent)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[var(--sneat-accent-hover)]"
          >
            Kelola Tugas
          </a>
          <a
            href="#mata-kuliah"
            className="inline-flex items-center rounded-[10px] border border-[var(--sneat-stroke)] bg-white px-4 py-2 text-sm font-semibold text-[var(--sneat-ink)] transition hover:bg-[var(--sneat-accent-soft)]/50"
          >
            Atur Mata Kuliah
          </a>
        </div>
      </section>

      <DashboardWorkspace
        initialCourses={serializedCourses}
        initialTasks={serializedTasks}
        timezone={session.timezone}
      />
    </SneatShell>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--sneat-bg)] text-sm font-medium text-[var(--sneat-muted)]">
          Memuat dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
