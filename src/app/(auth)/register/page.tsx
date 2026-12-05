import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4 py-12">
      <div className="surface-card w-full max-w-md p-6 sm:p-8">
        <div className="mb-6 text-center">
          <span
            aria-hidden="true"
            className="mx-auto mb-3 inline-grid h-10 w-10 place-items-center rounded-xl bg-[var(--accent-primary)] text-xs font-extrabold text-white"
          >
            ST
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
            Buat Akun Baru
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Mulai catat mata kuliah dan tenggat tugas Anda.
          </p>
        </div>
        <RegisterForm />
      </div>
    </main>
  );
}
