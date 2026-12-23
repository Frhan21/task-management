import NextAuth from "next-auth";
import type { NextAuthRequest } from "next-auth";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { createAuthConfig } from "@/server/auth.config";

// Proteksi route (Next 16: middleware.ts → proxy.ts). Ini kenyamanan, bukan
// keamanan — otorisasi tetap ditegakkan di service (ARCHITECTURE §7).
// Proxy juga satu-satunya tempat refresh token dirotasi, karena hanya di sini cookie
// baru pasti sampai ke browser. Karena itu /api/v1 ikut masuk matcher.
const { auth } = NextAuth(createAuthConfig("rotate"));

const PROTECTED_PATHS = ["/dashboard", "/projects", "/settings"];
const KEEP_COOKIE_HEADER = "x-session-unchanged";

type SessionState = { err?: string; rotated?: boolean } | null;

const authProxy = auth((request: NextAuthRequest) => {
  // request.auth = payload JWT pada strategi jwt — err menandai sesi mati.
  const session = request.auth as SessionState;
  const response = route(request, Boolean(session && !session.err));
  if (session && !session.err && !session.rotated) response.headers.set(KEEP_COOKIE_HEADER, "1");
  return response;
});

function route(request: NextRequest, isLoggedIn: boolean) {
  const { pathname } = request.nextUrl;

  // API tidak pernah di-redirect: 401 berasal dari requireActor().
  if (pathname.startsWith("/api/")) return NextResponse.next();

  if (pathname === "/login" || pathname === "/register") {
    if (isLoggedIn) return NextResponse.redirect(new URL("/dashboard", request.url));
    return NextResponse.next();
  }

  if (
    !isLoggedIn &&
    PROTECTED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))
  ) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// Auth.js menulis ulang cookie di setiap response. Tanpa penyaringan ini, response lambat
// yang masih membawa token lama bisa menimpa cookie hasil rotasi request lain.
export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const response = (await authProxy(request, event as never)) as Response;
  if (response.headers.has(KEEP_COOKIE_HEADER)) {
    response.headers.delete(KEEP_COOKIE_HEADER);
    response.headers.delete("set-cookie");
  }
  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/projects/:path*",
    "/settings/:path*",
    "/login",
    "/register",
    "/api/v1/:path*",
  ],
};
