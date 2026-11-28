import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { createCourse, listCoursesByUser } from "@/services/course.service";
import { createCourseSchema } from "@/validators/course.validator";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const courses = await listCoursesByUser(session.userId);
    return NextResponse.json({ courses }, { status: 200 });
  } catch (error) {
    console.error("List courses error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar mata kuliah" },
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

    const parsed = createCourseSchema.safeParse(body);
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

    const course = await createCourse(session.userId, parsed.data);
    return NextResponse.json({ course }, { status: 201 });
  } catch (error) {
    console.error("Create course error:", error);
    return NextResponse.json(
      { error: "Gagal membuat mata kuliah" },
      { status: 500 }
    );
  }
}
