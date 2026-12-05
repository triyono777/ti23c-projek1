"use client";

import { useState, type ReactNode } from "react";

interface SneatShellProps {
  userName: string;
  userEmail: string;
  headerActions: ReactNode;
  children: ReactNode;
}

type NavSection = "ringkasan" | "tugas" | "mata-kuliah";

const NAV_ITEMS: { id: NavSection; label: string; href: string }[] = [
  { id: "ringkasan", label: "Ringkasan", href: "#ringkasan" },
  { id: "tugas", label: "Daftar Tugas", href: "#tugas" },
  { id: "mata-kuliah", label: "Mata Kuliah", href: "#mata-kuliah" },
];

export function SneatShell({
  userName,
  userEmail,
  headerActions,
  children,
}: SneatShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSection>("ringkasan");

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const activeLabel =
    NAV_ITEMS.find((item) => item.id === activeSection)?.label ?? "Ringkasan";

  return (
    <div className="min-h-screen bg-[var(--sneat-bg)] text-[var(--sneat-ink)] lg:grid lg:grid-cols-[15.25rem_minmax(0,1fr)]">
      <a
        href="#utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--sneat-accent)] focus:shadow-md"
      >
        Lewati ke konten
      </a>

      <aside
        aria-label="Navigasi dashboard"
        className="border-b border-[var(--sneat-stroke)] bg-[var(--sneat-surface)] px-4 py-4 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r lg:px-4 lg:py-5"
      >
        <div className="flex items-center justify-between gap-3">
          <a
            href="#ringkasan"
            onClick={() => setActiveSection("ringkasan")}
            className="flex items-center gap-2.5 text-[1.1rem] font-extrabold tracking-tight text-[var(--sneat-ink)]"
          >
            <span
              aria-hidden="true"
              className="inline-grid h-9 w-9 place-items-center rounded-xl bg-[var(--sneat-accent-soft)] text-sm font-extrabold text-[var(--sneat-accent)]"
            >
              ST
            </span>
            <span>Student Tasks</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-controls="sidebar-nav"
            aria-expanded={mobileNavOpen}
            className="rounded-lg border border-[var(--sneat-stroke)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--sneat-ink)] lg:hidden"
          >
            {mobileNavOpen ? "Tutup" : "Menu"}
          </button>
        </div>

        <nav
          id="sidebar-nav"
          aria-label="Menu utama"
          className={`${mobileNavOpen ? "mt-4 block" : "hidden"} lg:mt-6 lg:block lg:flex-1`}
        >
          <p className="mb-2 px-3 text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[var(--sneat-muted)]">
            Ruang Kerja
          </p>
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`block rounded-[10px] px-3.5 py-2.5 text-sm transition ${
                      isActive
                        ? "bg-[var(--sneat-accent-soft)] font-bold text-[var(--sneat-accent)]"
                        : "font-medium text-[var(--sneat-muted)] hover:bg-[var(--sneat-accent-soft)]/60 hover:text-[var(--sneat-accent)]"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto hidden border-t border-[var(--sneat-stroke)] pt-4 lg:block">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--sneat-accent-soft)] text-xs font-bold text-[var(--sneat-accent)]"
            >
              {initials || "ST"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--sneat-ink)]">
                {userName}
              </p>
              <p className="truncate text-[11px] text-[var(--sneat-muted)]">
                {userEmail}
              </p>
            </div>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="mx-auto flex w-full max-w-[1250px] flex-col gap-5 px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
          <header className="sneat-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-2 text-sm text-[var(--sneat-muted)]">
              <span className="font-medium">Workspace</span>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[var(--sneat-ink)]">
                {activeLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden rounded-full bg-[var(--sneat-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--sneat-accent)] sm:inline-block">
                {userName}
              </span>
              {headerActions}
            </div>
          </header>

          <main id="utama" tabIndex={-1} className="space-y-5 outline-none">
            {children}
          </main>

          <footer className="pb-2 text-xs text-[var(--sneat-muted)]">
            Student Task Manager · Tampilan terinspirasi Sneat Free
          </footer>
        </div>
      </div>
    </div>
  );
}
