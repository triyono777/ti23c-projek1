import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 py-16">
      <div className="surface-card mx-auto max-w-xl p-8 sm:p-10">
        <span className="inline-block rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]">
          Student Task Management System
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
          Kelola Tugas Perkuliahan Tanpa Terlewat Deadline
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--ink-muted)]">
          Catat tugas dari berbagai mata kuliah, pantau tenggat waktu terdekat,
          dan atur prioritas belajar Anda dalam satu tempat.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/register"
            className="rounded-lg bg-[var(--accent-primary)] px-6 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)]"
          >
            Daftar Gratis
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-[var(--border-subtle)] bg-white px-6 py-2.5 text-center text-sm font-medium text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
          >
            Masuk
          </Link>
        </div>
      </div>
    </main>
  );
}
