import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--sneat-bg)] px-4 py-12">
      <div className="sneat-card w-full max-w-md p-6 sm:p-8">
        <div className="mb-6 text-center">
          <span
            aria-hidden="true"
            className="mx-auto mb-3 inline-grid h-10 w-10 place-items-center rounded-xl bg-[var(--sneat-accent-soft)] text-sm font-extrabold text-[var(--sneat-accent)]"
          >
            ST
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--sneat-ink)]">
            Masuk ke Akun
          </h1>
          <p className="mt-1 text-sm text-[var(--sneat-muted)]">
            Kelola dan pantau tugas perkuliahan Anda.
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
