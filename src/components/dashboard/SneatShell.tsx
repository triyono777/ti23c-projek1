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
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] lg:grid lg:grid-cols-[14.75rem_minmax(0,1fr)]">
      <a
        href="#utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--accent-primary)] focus:shadow-md"
      >
        Lewati ke konten
      </a>

      <aside
        aria-label="Navigasi dashboard"
        className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r lg:px-4 lg:py-5"
      >
        <div className="flex items-center justify-between gap-3">
          <a
            href="#ringkasan"
            onClick={() => setActiveSection("ringkasan")}
            className="flex items-center gap-2.5 text-base font-bold tracking-tight text-[var(--ink-primary)]"
          >
            <span
              aria-hidden="true"
              className="inline-grid h-8 w-8 place-items-center rounded-lg bg-[var(--accent-primary)] text-xs font-extrabold text-white"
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
            className="rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] lg:hidden"
          >
            {mobileNavOpen ? "Tutup" : "Menu"}
          </button>
        </div>

        <nav
          id="sidebar-nav"
          aria-label="Menu utama"
          className={`${mobileNavOpen ? "mt-3 block" : "hidden"} lg:mt-6 lg:block lg:flex-1`}
        >
          <p className="mb-2 px-3 text-xs font-medium text-[var(--ink-muted)]">
            Ruang kerja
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
                    className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                      isActive
                        ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-primary)]"
                        : "font-medium text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto hidden border-t border-[var(--border-subtle)] pt-4 lg:block">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent-primary)]"
            >
              {initials || "ST"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                {userName}
              </p>
              <p className="truncate text-[11px] text-[var(--ink-muted)]">
                {userEmail}
              </p>
            </div>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-5 px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
          <header className="surface-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-[var(--ink-muted)]">Workspace</span>
              <span aria-hidden="true" className="text-[var(--border-subtle)]">
                /
              </span>
              <span className="font-semibold text-[var(--ink-primary)]">
                {activeLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {headerActions}
            </div>
          </header>

          <main id="utama" tabIndex={-1} className="space-y-5 outline-none">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
