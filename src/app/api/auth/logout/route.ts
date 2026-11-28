import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json(
    { message: "Berhasil logout" },
    { status: 200 }
  );
  clearSessionCookie(response);
  return response;
}
