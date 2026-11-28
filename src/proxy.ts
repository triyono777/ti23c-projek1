import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

const PROTECTED_PAGE_PREFIXES = ["/dashboard"];
const AUTH_PAGES = ["/login", "/register"];
const PROTECTED_API_PREFIXES = [
  "/api/courses",
  "/api/tasks",
  "/api/notifications",
];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (matchesPrefix(pathname, PROTECTED_API_PREFIXES) && !session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (matchesPrefix(pathname, PROTECTED_PAGE_PREFIXES) && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (AUTH_PAGES.includes(pathname) && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/register",
    "/api/courses/:path*",
    "/api/tasks/:path*",
    "/api/notifications/:path*",
  ],
};
