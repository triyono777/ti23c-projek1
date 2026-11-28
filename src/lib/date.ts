import type { TaskStatusValue } from "@/validators/task.validator";

export function isTaskOverdue(
  deadline: Date | string,
  status: TaskStatusValue,
  now: Date = new Date()
): boolean {
  if (status === "DONE") {
    return false;
  }
  const deadlineDate =
    typeof deadline === "string" ? new Date(deadline) : deadline;
  return deadlineDate.getTime() < now.getTime();
}

export function formatDeadlineLocal(
  deadline: Date | string,
  timezone?: string
): string {
  const date = typeof deadline === "string" ? new Date(deadline) : deadline;
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    ...(timezone ? { timeZone: timezone } : {}),
  }).format(date);
}

export function toDatetimeLocalInputValue(deadline: Date | string): string {
  const date = typeof deadline === "string" ? new Date(deadline) : deadline;
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
