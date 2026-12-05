"use client";

import { useState } from "react";

const SAMPLE_TASKS = [
  {
    title: "Laporan Praktikum Basis Data",
    course: "Basis Data II",
    color: "#4e48c4",
    due: "Besok, 23:59",
    status: "In Progress",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    title: "Presentasi Arsitektur Microservices",
    course: "Rekayasa Perangkat Lunak",
    color: "#0ea5e9",
    due: "3 hari lagi",
    status: "To-Do",
    badgeClass: "bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[#d8d5fe]",
  },
  {
    title: "Ringkasan Jurnal AI Terapan",
    course: "Kecerdasan Buatan",
    color: "#10b981",
    due: "Selesai",
    status: "Done",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
];

export function Hero3DPreview() {
  const [tilt, setTilt] = useState<{ x: number; y: number } | null>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Number((-py * 12).toFixed(2)),
      y: Number((px * 14).toFixed(2)),
    });
  }

  function handlePointerLeave() {
    setTilt(null);
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-hidden="true"
      className="hero-3d-stage relative mx-auto w-full max-w-[460px] py-6"
    >
      <div
        className="pointer-events-none absolute inset-6 -z-10 rounded-3xl bg-[radial-gradient(circle_at_50%_40%,rgba(78,72,196,0.22),transparent_70%)] blur-2xl"
      />

      <div
        className="hero-3d-board relative rounded-2xl border border-[var(--border-subtle)] bg-white/95 p-5 shadow-[0_24px_60px_rgba(30,34,53,0.14)] backdrop-blur-sm"
        style={
          tilt
            ? {
                animation: "none",
                transform: `translate3d(0, -4px, 40px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              }
            : undefined
        }
      >
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <span className="inline-grid h-7 w-7 place-items-center rounded-lg bg-[var(--accent-primary)] text-[11px] font-bold text-white">
              ST
            </span>
            <div>
              <p className="text-xs font-bold text-[var(--ink-primary)]">
                Ringkasan Semester
              </p>
              <p className="text-[11px] text-[var(--ink-muted)]">
                3 mata kuliah aktif
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[var(--accent-primary)]">
            H-1 Aktif
          </span>
        </div>

        <div className="hero-3d-layer-front space-y-2.5">
          {SAMPLE_TASKS.map((task) => (
            <div
              key={task.title}
              className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 shadow-sm"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: task.color }}
                  />
                  <span className="truncate text-[11px] font-medium text-[var(--ink-muted)]">
                    {task.course}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs font-semibold text-[var(--ink-primary)]">
                  {task.title}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <span
                  className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${task.badgeClass}`}
                >
                  {task.status}
                </span>
                <p className="mt-1 text-[10px] tabular-nums text-[var(--ink-muted)]">
                  {task.due}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="hero-3d-layer-badge mt-4 flex items-center justify-between rounded-xl border border-[#d8d5fe] bg-[var(--accent-soft)] px-3.5 py-2.5 shadow-md">
          <div>
            <p className="text-[11px] font-semibold text-[var(--accent-primary)]">
              Pengingat otomatis H-1
            </p>
            <p className="text-[11px] text-[var(--ink-muted)]">
              Notifikasi dikirim sebelum tenggat
            </p>
          </div>
          <span className="rounded-lg bg-[var(--accent-primary)] px-2.5 py-1 text-xs font-bold tabular-nums text-white">
            24j
          </span>
        </div>
      </div>
    </div>
  );
}
