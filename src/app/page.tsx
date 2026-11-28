import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 py-16">
      <div className="mx-auto max-w-xl text-center">
        <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          Student Task Management System
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          Kelola Tugas Perkuliahan Tanpa Terlewat Deadline
        </h1>
        <p className="mt-4 text-base text-zinc-600">
          Catat tugas dari berbagai mata kuliah, pantau tenggat waktu terdekat,
          dan atur prioritas belajar Anda dalam satu tempat.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Daftar Gratis
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-zinc-300 bg-white px-6 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100"
          >
            Masuk
          </Link>
        </div>
      </div>
    </main>
  );
}
