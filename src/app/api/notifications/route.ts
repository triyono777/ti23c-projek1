import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { listNotificationsByUser } from "@/services/reminder.service";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const notifications = await listNotificationsByUser(session.userId);
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    return NextResponse.json(
      { notifications, unreadCount },
      { status: 200 }
    );
  } catch (error) {
    console.error("List notifications error:", error);
    return NextResponse.json(
      { error: "Gagal memuat notifikasi" },
      { status: 500 }
    );
  }
}
