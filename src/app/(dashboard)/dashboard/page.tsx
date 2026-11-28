import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { CourseManager } from "@/components/courses/CourseManager";
import { getSessionFromCookies } from "@/lib/auth";
import { listCoursesByUser } from "@/services/course.service";

async function DashboardContent() {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  const courses = await listCoursesByUser(session.userId);
  const serializedCourses = courses.map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    taskCount: c.taskCount,
  }));

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div>
            <h1 className="text-lg font-semibold text-zinc-900">
              Student Task Manager
            </h1>
            <p className="text-xs text-zinc-500">
              {session.name} ({session.email})
            </p>
          </div>
          <LogoutButton />
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <CourseManager initialCourses={serializedCourses} />

        <section className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center">
          <p className="text-sm text-zinc-600">
            Modul Manajemen Tugas &amp; Dashboard Tenggat (Fase 3 &amp; 4) akan
            ditampilkan di sini.
          </p>
        </section>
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
