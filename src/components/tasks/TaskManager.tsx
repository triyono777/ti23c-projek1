"use client";

import { useMemo, useState } from "react";
import type { CourseItem } from "@/components/courses/CourseManager";
import {
  formatDeadlineLocal,
  isTaskOverdue,
  toDatetimeLocalInputValue,
} from "@/lib/date";
import {
  computeTaskSummary,
  filterAndSortTasks,
  type TaskSortOption,
} from "@/lib/task-filter";
import type {
  TaskPriorityValue,
  TaskStatusValue,
} from "@/validators/task.validator";

export interface TaskItem {
  id: string;
  courseId: string;
  courseName: string;
  courseColor: string;
  title: string;
  description: string | null;
  referenceUrl: string | null;
  deadline: string;
  priority: TaskPriorityValue;
  status: TaskStatusValue;
}

interface TaskManagerProps {
  courses: CourseItem[];
  initialTasks: TaskItem[];
  timezone?: string;
  onTaskCountDelta?: (courseId: string, delta: number) => void;
}

const PRIORITY_STYLES: Record<TaskPriorityValue, string> = {
  LOW: "bg-zinc-100 text-zinc-700",
  MEDIUM: "bg-amber-100 text-amber-800",
  HIGH: "bg-red-100 text-red-700",
};

const STATUS_LABELS: Record<TaskStatusValue, string> = {
  TODO: "To-Do",
  IN_PROGRESS: "In Progress",
  DONE: "Done",
};

function sortTasks(items: TaskItem[]): TaskItem[] {
  return [...items].sort((a, b) => {
    const aDone = a.status === "DONE" ? 1 : 0;
    const bDone = b.status === "DONE" ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });
}

export function TaskManager({
  courses,
  initialTasks,
  timezone,
  onTaskCountDelta,
}: TaskManagerProps) {
  const [tasks, setTasks] = useState<TaskItem[]>(() => sortTasks(initialTasks));
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<TaskPriorityValue>("MEDIUM");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [description, setDescription] = useState("");
  const [showOptional, setShowOptional] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCourseId, setEditCourseId] = useState("");
  const [editDeadline, setEditDeadline] = useState("");
  const [editPriority, setEditPriority] = useState<TaskPriorityValue>("MEDIUM");
  const [editReferenceUrl, setEditReferenceUrl] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const [filterCourseId, setFilterCourseId] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState<"ALL" | TaskStatusValue>(
    "ALL"
  );
  const [filterPriority, setFilterPriority] = useState<
    "ALL" | TaskPriorityValue
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<TaskSortOption>("DEADLINE_ASC");

  const summary = useMemo(() => computeTaskSummary(tasks), [tasks]);

  const visibleTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        courseId: filterCourseId,
        status: filterStatus,
        priority: filterPriority,
        search: searchQuery,
        sortBy,
      }),
    [tasks, filterCourseId, filterStatus, filterPriority, searchQuery, sortBy]
  );

  const hasActiveFilter =
    filterCourseId !== "ALL" ||
    filterStatus !== "ALL" ||
    filterPriority !== "ALL" ||
    searchQuery.trim().length > 0;

  function resetFilters() {
    setFilterCourseId("ALL");
    setFilterStatus("ALL");
    setFilterPriority("ALL");
    setSearchQuery("");
    setSortBy("DEADLINE_ASC");
  }

  const selectedCourseId =
    courses.some((c) => c.id === courseId) ? courseId : (courses[0]?.id ?? "");

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedCourseId) {
      setError("Tambahkan minimal satu mata kuliah terlebih dahulu.");
      return;
    }

    setError(null);
    setIsCreating(true);

    try {
      const isoDeadline = new Date(deadline).toISOString();
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          courseId: selectedCourseId,
          deadline: isoDeadline,
          priority,
          referenceUrl,
          description,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menambahkan tugas");
        return;
      }

      setTasks((prev) => sortTasks([...prev, data.task]));
      onTaskCountDelta?.(selectedCourseId, 1);
      setTitle("");
      setDeadline("");
      setPriority("MEDIUM");
      setReferenceUrl("");
      setDescription("");
    } catch {
      setError("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setIsCreating(false);
    }
  }

  async function handleStatusChange(task: TaskItem, status: TaskStatusValue) {
    setError(null);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memperbarui status tugas");
        return;
      }

      setTasks((prev) =>
        sortTasks(prev.map((t) => (t.id === task.id ? data.task : t)))
      );
    } catch {
      setError("Terjadi kesalahan jaringan. Coba lagi.");
    }
  }

  function startEdit(task: TaskItem) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditCourseId(task.courseId);
    setEditDeadline(toDatetimeLocalInputValue(task.deadline));
    setEditPriority(task.priority);
    setEditReferenceUrl(task.referenceUrl ?? "");
    setEditDescription(task.description ?? "");
    setError(null);
  }

  async function handleUpdate(task: TaskItem) {
    setError(null);
    setIsUpdating(true);

    try {
      const isoDeadline = new Date(editDeadline).toISOString();
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          courseId: editCourseId,
          deadline: isoDeadline,
          priority: editPriority,
          referenceUrl: editReferenceUrl,
          description: editDescription,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memperbarui tugas");
        return;
      }

      if (task.courseId !== editCourseId) {
        onTaskCountDelta?.(task.courseId, -1);
        onTaskCountDelta?.(editCourseId, 1);
      }

      setTasks((prev) =>
        sortTasks(prev.map((t) => (t.id === task.id ? data.task : t)))
      );
      setEditingId(null);
    } catch {
      setError("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleDelete(task: TaskItem) {
    setError(null);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menghapus tugas");
        return;
      }

      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      onTaskCountDelta?.(task.courseId, -1);
    } catch {
      setError("Terjadi kesalahan jaringan. Coba lagi.");
    }
  }

  return (
    <section id="tugas" className="sneat-card p-5 sm:p-6">
      <div className="mb-5">
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--sneat-muted)]">
          Manajemen Tugas
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-tight text-[var(--sneat-ink)]">
          Daftar Tugas
        </h2>
        <p className="mt-1 text-sm text-[var(--sneat-muted)]">
          Catat tugas baru dengan cepat dan pantau progres hingga selesai.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <article className="sneat-card p-4">
          <span className="inline-grid h-9 w-9 place-items-center rounded-xl bg-[var(--sneat-accent-soft)] text-xs font-extrabold text-[var(--sneat-accent)]">
            01
          </span>
          <p className="mt-3 text-xs font-medium text-[var(--sneat-muted)]">
            Tugas Aktif
          </p>
          <strong className="mt-0.5 block text-2xl font-extrabold tracking-tight text-[var(--sneat-ink)]">
            {summary.totalActive}
          </strong>
        </article>
        <article className="sneat-card p-4">
          <span className="inline-grid h-9 w-9 place-items-center rounded-xl bg-[#fff0dd] text-xs font-extrabold text-[#82480c]">
            02
          </span>
          <p className="mt-3 text-xs font-medium text-[var(--sneat-muted)]">
            Deadline &le; 24 Jam
          </p>
          <strong className="mt-0.5 block text-2xl font-extrabold tracking-tight text-[#82480c]">
            {summary.dueWithin24h}
          </strong>
        </article>
        <article className="sneat-card p-4">
          <span className="inline-grid h-9 w-9 place-items-center rounded-xl bg-[#ffe5e7] text-xs font-extrabold text-[#b42318]">
            03
          </span>
          <p className="mt-3 text-xs font-medium text-[var(--sneat-muted)]">
            Overdue
          </p>
          <strong className="mt-0.5 block text-2xl font-extrabold tracking-tight text-[#b42318]">
            {summary.overdue}
          </strong>
        </article>
        <article className="sneat-card p-4">
          <span className="inline-grid h-9 w-9 place-items-center rounded-xl bg-[#e5f6ed] text-xs font-extrabold text-[#176141]">
            04
          </span>
          <p className="mt-3 text-xs font-medium text-[var(--sneat-muted)]">
            Selesai
          </p>
          <strong className="mt-0.5 block text-2xl font-extrabold tracking-tight text-[#176141]">
            {summary.done}
          </strong>
        </article>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="mb-6 space-y-3 rounded-xl border border-[var(--sneat-stroke)] bg-[#f8f8fc] p-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label
              htmlFor="task-title"
              className="block text-xs font-medium text-zinc-700"
            >
              Judul Tugas *
            </label>
            <input
              id="task-title"
              type="text"
              required
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Laporan Praktikum Modul 3"
              className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="task-course"
              className="block text-xs font-medium text-zinc-700"
            >
              Mata Kuliah *
            </label>
            <select
              id="task-course"
              required
              disabled={courses.length === 0}
              value={selectedCourseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-zinc-100"
            >
              {courses.length === 0 ? (
                <option value="">Buat mata kuliah dulu</option>
              ) : (
                courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="task-deadline"
              className="block text-xs font-medium text-zinc-700"
            >
              Deadline *
            </label>
            <input
              id="task-deadline"
              type="datetime-local"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowOptional((prev) => !prev)}
            className="text-xs font-semibold text-[var(--sneat-accent)] hover:underline"
          >
            {showOptional
              ? "Sembunyikan detail opsional"
              : "+ Detail opsional (prioritas, link, catatan)"}
          </button>

          <button
            type="submit"
            disabled={isCreating || courses.length === 0}
            className="rounded-[10px] bg-[var(--sneat-accent)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[var(--sneat-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCreating ? "Menyimpan..." : "Tambah Tugas"}
          </button>
        </div>

        {showOptional && (
          <div className="grid grid-cols-1 gap-3 border-t border-zinc-200 pt-3 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <label
                htmlFor="task-priority"
                className="block text-xs font-medium text-zinc-700"
              >
                Prioritas
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as TaskPriorityValue)
                }
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div className="sm:col-span-9">
              <label
                htmlFor="task-url"
                className="block text-xs font-medium text-zinc-700"
              >
                Link Referensi (LMS / Google Drive)
              </label>
              <input
                id="task-url"
                type="url"
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
                placeholder="https://lms.kampus.ac.id/..."
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-12">
              <label
                htmlFor="task-description"
                className="block text-xs font-medium text-zinc-700"
              >
                Catatan / Deskripsi
              </label>
              <textarea
                id="task-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Instruksi singkat atau pembagian kelompok..."
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </form>

      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-12">
        <input
          type="search"
          aria-label="Cari tugas berdasarkan judul"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari judul tugas..."
          className="sm:col-span-4 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none"
        />

        <select
          aria-label="Filter mata kuliah"
          value={filterCourseId}
          onChange={(e) => setFilterCourseId(e.target.value)}
          className="sm:col-span-3 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="ALL">Semua Mata Kuliah</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter status"
          value={filterStatus}
          onChange={(e) =>
            setFilterStatus(e.target.value as "ALL" | TaskStatusValue)
          }
          className="sm:col-span-2 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="ALL">Semua Status</option>
          <option value="TODO">To-Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>

        <select
          aria-label="Filter prioritas"
          value={filterPriority}
          onChange={(e) =>
            setFilterPriority(e.target.value as "ALL" | TaskPriorityValue)
          }
          className="sm:col-span-1 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs font-medium text-zinc-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="ALL">Prioritas</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <select
          aria-label="Urutkan tugas"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as TaskSortOption)}
          className="sm:col-span-2 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="DEADLINE_ASC">Deadline Terdekat</option>
          <option value="PRIORITY_DESC">Prioritas Tertinggi</option>
        </select>
      </div>

      {hasActiveFilter && (
        <div className="mb-4 flex items-center justify-between text-xs text-zinc-600">
          <span>
            Menampilkan {visibleTasks.length} dari {tasks.length} tugas
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="font-semibold text-[var(--sneat-accent)] hover:underline"
          >
            Reset filter
          </button>
        </div>
      )}

      {visibleTasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-500">
          {tasks.length === 0
            ? "Belum ada tugas tercatat. Gunakan form di atas untuk menambahkan tugas pertama Anda."
            : "Tidak ada tugas yang cocok dengan filter saat ini."}
        </div>
      ) : (
        <ul className="space-y-3">
          {visibleTasks.map((task) => {
            const overdue = isTaskOverdue(task.deadline, task.status);
            const isDone = task.status === "DONE";

            return (
              <li
                key={task.id}
                className={`rounded-xl border p-4 transition ${
                  isDone
                    ? "border-zinc-200 bg-zinc-50/70 opacity-80"
                    : overdue
                      ? "border-red-200 bg-red-50/30"
                      : "border-zinc-200 bg-white"
                }`}
              >
                {editingId === task.id ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        aria-label="Edit judul tugas"
                        className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900"
                      />
                      <select
                        value={editCourseId}
                        onChange={(e) => setEditCourseId(e.target.value)}
                        aria-label="Edit mata kuliah"
                        className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900"
                      >
                        {courses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="datetime-local"
                        value={editDeadline}
                        onChange={(e) => setEditDeadline(e.target.value)}
                        aria-label="Edit deadline"
                        className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <select
                        value={editPriority}
                        onChange={(e) =>
                          setEditPriority(e.target.value as TaskPriorityValue)
                        }
                        aria-label="Edit prioritas"
                        className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900"
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>
                      <input
                        type="url"
                        value={editReferenceUrl}
                        onChange={(e) => setEditReferenceUrl(e.target.value)}
                        placeholder="URL referensi (opsional)"
                        aria-label="Edit URL referensi"
                        className="sm:col-span-2 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900"
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Catatan (opsional)"
                      aria-label="Edit catatan"
                      className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900"
                    />

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpdate(task)}
                        disabled={isUpdating}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                      >
                        {isUpdating ? "Menyimpan..." : "Simpan"}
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
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
                          style={{ backgroundColor: task.courseColor }}
                        >
                          {task.courseName}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLES[task.priority]}`}
                        >
                          {task.priority}
                        </span>
                        {overdue && (
                          <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-medium text-white">
                            Overdue
                          </span>
                        )}
                      </div>

                      <h3
                        className={`text-sm font-semibold ${
                          isDone
                            ? "text-zinc-500 line-through"
                            : "text-zinc-900"
                        }`}
                      >
                        {task.title}
                      </h3>

                      <p className="text-xs text-zinc-600">
                        Deadline:{" "}
                        <span className="font-medium text-zinc-800">
                          {formatDeadlineLocal(task.deadline, timezone)}
                        </span>
                      </p>

                      {task.description && (
                        <p className="text-xs text-zinc-600">
                          {task.description}
                        </p>
                      )}

                      {task.referenceUrl && (
                        <a
                          href={task.referenceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block text-xs font-medium text-blue-600 hover:underline"
                        >
                          Buka Referensi &rarr;
                        </a>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Ubah status ${task.title}`}
                        value={task.status}
                        onChange={(e) =>
                          handleStatusChange(
                            task,
                            e.target.value as TaskStatusValue
                          )
                        }
                        className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-800 focus:border-blue-500 focus:outline-none"
                      >
                        {(
                          Object.entries(STATUS_LABELS) as [
                            TaskStatusValue,
                            string,
                          ][]
                        ).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => startEdit(task)}
                        className="rounded-lg border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(task)}
                        className="rounded-lg border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
