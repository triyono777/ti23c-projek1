import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { getSessionFromCookies } from "@/lib/auth";

async function DashboardContent() {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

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

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-zinc-900">
            Selamat datang, {session.name}
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            Autentikasi berhasil. Modul Manajemen Mata Kuliah (Fase 2) dan
            Manajemen Tugas (Fase 3) akan ditampilkan di sini.
          </p>
        </div>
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
