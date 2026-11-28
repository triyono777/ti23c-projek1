import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import {
  CourseHasTasksError,
  CourseNotFoundError,
  deleteCourse,
  updateCourse,
} from "@/services/course.service";
import { updateCourseSchema } from "@/validators/course.validator";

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

    const parsed = updateCourseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Data mata kuliah tidak valid",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const course = await updateCourse(session.userId, id, parsed.data);
    return NextResponse.json({ course }, { status: 200 });
  } catch (error) {
    if (error instanceof CourseNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    console.error("Update course error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui mata kuliah" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const confirmWithTasks = searchParams.get("confirm") === "true";

    await deleteCourse(session.userId, id, confirmWithTasks);
    return NextResponse.json(
      { message: "Mata kuliah berhasil dihapus" },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof CourseNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    if (error instanceof CourseHasTasksError) {
      return NextResponse.json(
        {
          error: error.message,
          requiresConfirmation: true,
          taskCount: error.taskCount,
        },
        { status: 409 }
      );
    }
    console.error("Delete course error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus mata kuliah" },
      { status: 500 }
    );
  }
}
