import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--sneat-bg)] px-4 py-16">
      <div className="sneat-welcome mx-auto max-w-xl p-8 text-center sm:p-10">
        <span className="inline-block rounded-full bg-[var(--sneat-accent-soft)] px-3.5 py-1 text-xs font-bold text-[var(--sneat-accent)]">
          Student Task Management System
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--sneat-ink)] sm:text-4xl">
          Kelola Tugas Perkuliahan Tanpa Terlewat Deadline
        </h1>
        <p className="mt-4 text-base text-[var(--sneat-muted)]">
          Catat tugas dari berbagai mata kuliah, pantau tenggat waktu terdekat,
          dan atur prioritas belajar Anda dalam satu tempat.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className="rounded-[10px] bg-[var(--sneat-accent)] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--sneat-accent-hover)]"
          >
            Daftar Gratis
          </Link>
          <Link
            href="/login"
            className="rounded-[10px] border border-[var(--sneat-stroke)] bg-white px-6 py-2.5 text-sm font-semibold text-[var(--sneat-ink)] transition hover:bg-[var(--sneat-accent-soft)]/50"
          >
            Masuk
          </Link>
        </div>
      </div>
    </main>
  );
}
