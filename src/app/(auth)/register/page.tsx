import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Buat Akun Baru
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Mulai catat mata kuliah dan tenggat tugas Anda.
          </p>
        </div>
        <RegisterForm />
      </div>
    </main>
  );
}
