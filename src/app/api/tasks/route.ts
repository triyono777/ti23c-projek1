import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import {
  InvalidCourseOwnershipError,
  createTask,
  listTasksByUser,
} from "@/services/task.service";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  createTaskSchema,
  type TaskPriorityValue,
  type TaskStatusValue,
} from "@/validators/task.validator";

export async function GET(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId") || undefined;
    const rawStatus = searchParams.get("status");
    const rawPriority = searchParams.get("priority");
    const search = searchParams.get("search")?.trim() || undefined;

    const status = TASK_STATUSES.includes(rawStatus as TaskStatusValue)
      ? (rawStatus as TaskStatusValue)
      : undefined;

    const priority = TASK_PRIORITIES.includes(rawPriority as TaskPriorityValue)
      ? (rawPriority as TaskPriorityValue)
      : undefined;

    const tasks = await listTasksByUser(session.userId, {
      courseId,
      status,
      priority,
      search,
    });

    return NextResponse.json({ tasks }, { status: 200 });
  } catch (error) {
    console.error("List tasks error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar tugas" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Body request tidak valid" },
        { status: 400 }
      );
    }

    const parsed = createTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Data tugas tidak valid",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const task = await createTask(session.userId, parsed.data);
    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    if (error instanceof InvalidCourseOwnershipError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Create task error:", error);
    return NextResponse.json(
      { error: "Gagal membuat tugas" },
      { status: 500 }
    );
  }
}
