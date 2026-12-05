import Link from "next/link";
import { Hero3DPreview } from "@/components/landing/Hero3DPreview";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col justify-center bg-[var(--bg-canvas)] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
        <div>
          <span className="inline-block rounded-full bg-[var(--accent-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--accent-primary)]">
            Student Task Management System
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-5xl sm:leading-[1.12]">
            Kelola Tugas Perkuliahan Tanpa Terlewat Deadline
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
            Catat tugas dari berbagai mata kuliah, pantau tenggat waktu terdekat,
            dan atur prioritas belajar Anda dalam satu ruang kerja terpusat.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/register"
              className="rounded-lg bg-[var(--accent-primary)] px-6 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-hover)]"
            >
              Daftar Gratis
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-[var(--border-subtle)] bg-white px-6 py-3 text-center text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[var(--bg-subtle)]"
            >
              Masuk
            </Link>
          </div>

          <dl className="mt-10 grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold text-[var(--ink-primary)]">
                Kelompok Mata Kuliah
              </dt>
              <dd className="mt-1 text-xs text-[var(--ink-muted)]">
                Label warna per mata kuliah agar daftar tugas mudah dipindai.
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[var(--ink-primary)]">
                Filter &amp; Prioritas
              </dt>
              <dd className="mt-1 text-xs text-[var(--ink-muted)]">
                Urutkan berdasarkan tenggat terdekat atau tingkat urgensi.
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[var(--ink-primary)]">
                Pengingat H-1
              </dt>
              <dd className="mt-1 text-xs text-[var(--ink-muted)]">
                Notifikasi otomatis 24 jam sebelum batas pengumpulan.
              </dd>
            </div>
          </dl>
        </div>

        <Hero3DPreview />
      </div>
    </main>
  );
}
