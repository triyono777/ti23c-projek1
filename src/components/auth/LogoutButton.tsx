"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    setIsLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoading}
      className="rounded-[10px] border border-[var(--sneat-stroke)] bg-white px-3.5 py-1.5 text-sm font-semibold text-[var(--sneat-ink)] transition hover:bg-[var(--sneat-accent-soft)]/50 hover:text-[var(--sneat-accent)] disabled:opacity-60"
    >
      {isLoading ? "Keluar..." : "Keluar"}
    </button>
  );
}
