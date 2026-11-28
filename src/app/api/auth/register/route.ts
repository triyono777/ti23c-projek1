import { NextResponse } from "next/server";
import { setSessionCookie, signSessionToken } from "@/lib/auth";
import {
  EmailAlreadyExistsError,
  registerUser,
} from "@/services/auth.service";
import { registerSchema } from "@/validators/auth.validator";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Body request tidak valid" },
        { status: 400 }
      );
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Data registrasi tidak valid",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const user = await registerUser(parsed.data);
    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      timezone: user.timezone,
    });

    const response = NextResponse.json({ user }, { status: 201 });
    setSessionCookie(response, token);
    return response;
  } catch (error) {
    if (error instanceof EmailAlreadyExistsError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
