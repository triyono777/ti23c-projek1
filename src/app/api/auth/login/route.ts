import { NextResponse } from "next/server";
import { setSessionCookie, signSessionToken } from "@/lib/auth";
import {
  InvalidCredentialsError,
  authenticateUser,
} from "@/services/auth.service";
import { loginSchema } from "@/validators/auth.validator";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Body request tidak valid" },
        { status: 400 }
      );
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Data login tidak valid",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const user = await authenticateUser(parsed.data);
    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      timezone: user.timezone,
    });

    const response = NextResponse.json({ user }, { status: 200 });
    setSessionCookie(response, token);
    return response;
  } catch (error) {
    if (error instanceof InvalidCredentialsError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
