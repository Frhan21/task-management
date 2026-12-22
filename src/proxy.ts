import NextAuth from "next-auth";
import type { NextAuthRequest } from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/server/auth.config";

// Proteksi route (Next 16: middleware.ts → proxy.ts). Ini kenyamanan, bukan
// keamanan — otorisasi tetap ditegakkan di service (ARCHITECTURE §7).
const { auth } = NextAuth(authConfig);

const PROTECTED_PATHS = ["/dashboard", "/projects", "/settings"];

export const proxy = auth((request: NextAuthRequest) => {
  const { pathname } = request.nextUrl;
  // request.auth = payload JWT pada strategi jwt — err menandai sesi mati.
  const token = request.auth as { err?: string } | null;
  const isLoggedIn = Boolean(token && !token.err);

  if (pathname === "/login" || pathname === "/register") {
    if (isLoggedIn) return NextResponse.redirect(new URL("/dashboard", request.url));
    return NextResponse.next();
  }

  if (PROTECTED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/projects/:path*", "/settings/:path*", "/login", "/register"],
};
