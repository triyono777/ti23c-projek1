"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Hero3DPreview } from "@/components/landing/Hero3DPreview";
import BlurText from "@/components/reactbits/BlurText";
import Particles from "@/components/reactbits/Particles";

const WORKFLOW_STEPS = [
  {
    title: "Kelompokkan Mata Kuliah",
    description:
      "Beri label warna untuk tiap mata kuliah agar daftar tugas langsung terbaca dalam sekali lihat.",
    tag: "Terstruktur",
    speed: 0.04,
  },
  {
    title: "Atur Prioritas & Tenggat",
    description:
      "Filter status To-Do, In Progress, hingga Done serta urutkan otomatis berdasarkan deadline terdekat.",
    tag: "Fokus",
    speed: 0.08,
  },
  {
    title: "Pengingat H-1 Otomatis",
    description:
      "Dapatkan notifikasi 24 jam sebelum batas pengumpulan agar tidak ada tugas yang terlewat.",
    tag: "Tepat Waktu",
    speed: 0.12,
  },
];

export function LandingParallax() {
  const [scrollY, setScrollY] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(media.matches);
    syncMotion();
    media.addEventListener("change", syncMotion);

    let rafId = 0;
    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        setScrollY(window.scrollY);
        rafId = 0;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      media.removeEventListener("change", syncMotion);
      window.removeEventListener("scroll", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (reducedMotion) return;
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    setPointer({ x: nx, y: ny });
  }

  const orb1Transform = reducedMotion
    ? undefined
    : `translate3d(${pointer.x * -28}px, ${scrollY * 0.18 + pointer.y * -22}px, 0)`;

  const orb2Transform = reducedMotion
    ? undefined
    : `translate3d(${pointer.x * 24}px, ${scrollY * -0.14 + pointer.y * 20}px, 0)`;

  const heroCopyTransform = reducedMotion
    ? undefined
    : `translate3d(0, ${Math.min(scrollY * -0.06, 0)}px, 0)`;

  const hero3dTransform = reducedMotion
    ? undefined
    : `translate3d(${pointer.x * 10}px, ${scrollY * -0.14 + pointer.y * 8}px, 0)`;

  return (
    <main
      onPointerMove={handlePointerMove}
      className="relative overflow-x-clip bg-[var(--bg-canvas)]"
    >
      {/* Parallax & React Bits Particles background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <Particles
          particleCount={65}
          particleSpread={10}
          speed={0.08}
          particleColors={["#4e48c4", "#818cf8", "#0ea5e9"]}
          moveParticlesOnHover={!reducedMotion}
          particleHoverFactor={0.8}
          alphaParticles
          particleBaseSize={65}
          connections={false}
          className="h-full w-full opacity-55"
        />
        <div
          style={{ transform: orb1Transform }}
          className="absolute -left-24 top-12 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(78,72,196,0.16),transparent_70%)] blur-2xl transition-transform duration-200 ease-out"
        />
        <div
          style={{ transform: orb2Transform }}
          className="absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(14,165,233,0.12),transparent_70%)] blur-3xl transition-transform duration-200 ease-out"
        />
      </div>

      {/* Hero section */}
      <section className="relative mx-auto flex min-h-[88vh] w-full max-w-6xl items-center px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
          <div
            style={{ transform: heroCopyTransform }}
            className="will-change-transform"
          >
            <span className="inline-block rounded-full bg-[var(--accent-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--accent-primary)]">
              Student Task Management System
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-5xl sm:leading-[1.12]">
              <BlurText
                text="Kelola Tugas Perkuliahan Tanpa Terlewat Deadline"
                animateBy="words"
                direction="bottom"
                delay={60}
                trigger="load"
                className="inline-flex flex-wrap"
              />
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
              Catat tugas dari berbagai mata kuliah, pantau tenggat waktu
              terdekat, dan atur prioritas belajar Anda dalam satu ruang kerja
              terpusat.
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
          </div>

          <div
            style={{ transform: hero3dTransform }}
            className="will-change-transform"
          >
            <Hero3DPreview />
          </div>
        </div>
      </section>

      {/* Below-the-fold parallax feature band */}
      <section className="relative mx-auto w-full max-w-6xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-xl">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
            Dirancang untuk ritme kuliah harian
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-muted)] sm:text-base">
            Alur kerja sederhana dari mencatat mata kuliah hingga menyelesaikan
            setiap tenggat.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => {
            const offset = reducedMotion
              ? 0
              : Math.max(-24, Math.min(24, (scrollY - 260) * -item.speed));

            return (
              <article
                key={item.title}
                style={
                  reducedMotion
                    ? undefined
                    : { transform: `translate3d(0, ${offset}px, 0)` }
                }
                className="surface-card p-6 will-change-transform"
              >
                <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-primary)]">
                  {item.tag}
                </span>
                <h3 className="mt-3 text-base font-bold text-[var(--ink-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
