import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import {
  NotificationNotFoundError,
  markNotificationAsRead,
} from "@/services/reminder.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(_request: Request, context: RouteContext) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const notification = await markNotificationAsRead(session.userId, id);
    return NextResponse.json({ notification }, { status: 200 });
  } catch (error) {
    if (error instanceof NotificationNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    console.error("Mark notification read error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui notifikasi" },
      { status: 500 }
    );
  }
}
