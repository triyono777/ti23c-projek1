import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import {
  InvalidCourseOwnershipError,
  TaskNotFoundError,
  deleteTask,
  updateTask,
} from "@/services/task.service";
import { updateTaskSchema } from "@/validators/task.validator";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Body request tidak valid" },
        { status: 400 }
      );
    }

    const parsed = updateTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Data tugas tidak valid",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const task = await updateTask(session.userId, id, parsed.data);
    return NextResponse.json({ task }, { status: 200 });
  } catch (error) {
    if (error instanceof TaskNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    if (error instanceof InvalidCourseOwnershipError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Update task error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui tugas" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await deleteTask(session.userId, id);
    return NextResponse.json(
      { message: "Tugas berhasil dihapus" },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof TaskNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    console.error("Delete task error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus tugas" },
      { status: 500 }
    );
  }
}
