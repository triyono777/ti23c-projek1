import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { markAllNotificationsAsRead } from "@/services/reminder.service";

export async function POST() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const updatedCount = await markAllNotificationsAsRead(session.userId);
    return NextResponse.json({ updatedCount }, { status: 200 });
  } catch (error) {
    console.error("Mark all notifications read error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui notifikasi" },
      { status: 500 }
    );
  }
}
