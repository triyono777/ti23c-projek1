"use client";

import { useState } from "react";
import { COURSE_COLORS } from "@/validators/course.validator";

export interface CourseItem {
  id: string;
  name: string;
  color: string;
  taskCount: number;
}

interface CourseManagerProps {
  initialCourses: CourseItem[];
  onCoursesChange?: (courses: CourseItem[]) => void;
}

export function CourseManager({
  initialCourses,
  onCoursesChange,
}: CourseManagerProps) {
  const [internalCourses, setInternalCourses] =
    useState<CourseItem[]>(initialCourses);
  const courses = onCoursesChange ? initialCourses : internalCourses;

  function updateCourses(updater: (prev: CourseItem[]) => CourseItem[]) {
    if (onCoursesChange) {
      onCoursesChange(updater(initialCourses));
    } else {
      setInternalCourses(updater);
    }
  }
  const [name, setName] = useState("");
  const [color, setColor] = useState<string>(COURSE_COLORS[0]);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState<string>(COURSE_COLORS[0]);
  const [isUpdating, setIsUpdating] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<CourseItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsCreating(true);

    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menambahkan mata kuliah");
        return;
      }

      updateCourses((prev) =>
        [...prev, data.course].sort((a, b) => a.name.localeCompare(b.name))
      );
      setName("");
      setColor(COURSE_COLORS[0]);
    } catch {
      setError("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setIsCreating(false);
    }
  }

  function startEdit(course: CourseItem) {
    setEditingId(course.id);
    setEditName(course.name);
    setEditColor(course.color);
    setError(null);
  }

  async function handleUpdate(courseId: string) {
    setError(null);
    setIsUpdating(true);

    try {
      const res = await fetch(`/api/courses/${courseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName, color: editColor }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memperbarui mata kuliah");
        return;
      }

      updateCourses((prev) =>
        prev
          .map((c) => (c.id === courseId ? data.course : c))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      setEditingId(null);
    } catch {
      setError("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleDelete(course: CourseItem, confirmed = false) {
    if (course.taskCount > 0 && !confirmed) {
      setPendingDelete(course);
      return;
    }

    setError(null);
    setIsDeleting(true);

    try {
      const query = confirmed ? "?confirm=true" : "";
      const res = await fetch(`/api/courses/${course.id}${query}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (res.status === 409 && data.requiresConfirmation) {
        setPendingDelete({
          ...course,
          taskCount: data.taskCount ?? course.taskCount,
        });
        return;
      }

      if (!res.ok) {
        setError(data.error ?? "Gagal menghapus mata kuliah");
        return;
      }

      updateCourses((prev) => prev.filter((c) => c.id !== course.id));
      setPendingDelete(null);
    } catch {
      setError("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section id="mata-kuliah" className="sneat-card p-5 sm:p-6">
      <div className="mb-5">
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--sneat-muted)]">
          Kategori Akademik
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-tight text-[var(--sneat-ink)]">
          Daftar Mata Kuliah
        </h2>
        <p className="mt-1 text-sm text-[var(--sneat-muted)]">
          Kelompokkan tugas Anda berdasarkan mata kuliah dengan label warna.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {pendingDelete && (
        <div
          role="dialog"
          aria-label="Konfirmasi hapus mata kuliah"
          className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4"
        >
          <p className="text-sm font-medium text-amber-900">
            Mata kuliah &ldquo;{pendingDelete.name}&rdquo; masih memiliki{" "}
            {pendingDelete.taskCount} tugas.
          </p>
          <p className="mt-1 text-xs text-amber-800">
            Menghapus mata kuliah ini juga akan menghapus seluruh tugas yang
            terkait di dalamnya. Lanjutkan?
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => handleDelete(pendingDelete, true)}
              disabled={isDeleting}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              {isDeleting ? "Menghapus..." : "Ya, Hapus Semua"}
            </button>
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              disabled={isDeleting}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="mb-6 flex flex-col gap-3 rounded-xl border border-[var(--sneat-stroke)] bg-[#f8f8fc] p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label
            htmlFor="course-name"
            className="block text-xs font-medium text-zinc-700"
          >
            Nama Mata Kuliah
          </label>
          <input
            id="course-name"
            type="text"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Pemrograman Web"
            className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <span className="block text-xs font-medium text-zinc-700">
            Warna Label
          </span>
          <div className="mt-1 flex items-center gap-1.5 py-1.5">
            {COURSE_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Pilih warna ${c}`}
                onClick={() => setColor(c)}
                className={`h-6 w-6 rounded-full transition ${
                  color === c ? "ring-2 ring-zinc-900 ring-offset-2" : ""
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isCreating}
          className="rounded-[10px] bg-[var(--sneat-accent)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[var(--sneat-accent-hover)] disabled:opacity-60"
        >
          {isCreating ? "Menyimpan..." : "Tambah"}
        </button>
      </form>

      {courses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-500">
          Belum ada mata kuliah. Tambahkan mata kuliah pertama Anda di atas.
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200">
          {courses.map((course) => (
            <li
              key={course.id}
              className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              {editingId === course.id ? (
                <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    aria-label="Edit nama mata kuliah"
                    className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                  />
                  <div className="flex items-center gap-1">
                    {COURSE_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Pilih warna edit ${c}`}
                        onClick={() => setEditColor(c)}
                        className={`h-5 w-5 rounded-full ${
                          editColor === c
                            ? "ring-2 ring-zinc-900 ring-offset-1"
                            : ""
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdate(course.id)}
                      disabled={isUpdating}
                      className="rounded-[10px] bg-[var(--sneat-accent)] px-3 py-1.5 text-xs font-bold text-white hover:bg-[var(--sneat-accent-hover)] disabled:opacity-60"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full"
                      style={{ backgroundColor: course.color }}
                    />
                    <span className="text-sm font-medium text-zinc-900">
                      {course.name}
                    </span>
                    <span className="rounded-full bg-[var(--sneat-accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--sneat-accent)]">
                      {course.taskCount} tugas
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(course)}
                      className="rounded-lg border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(course)}
                      className="rounded-lg border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Hapus
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
