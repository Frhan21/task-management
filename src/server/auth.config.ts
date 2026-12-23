import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { loginSchema } from "@/lib/validation/auth";
import { UnauthorizedError } from "@/server/errors";
import { findUserById } from "@/server/repositories/user-repository";
import { authorizeCredentials } from "@/server/services/auth-service";
import {
  isRefreshTokenUsable,
  issueRefreshToken,
  revokeRefreshToken,
  rotateRefreshToken,
} from "@/server/services/refresh-token-service";

// Config dasar Auth.js v5. Dipakai bersama auth.ts (full + adapter) dan proxy.ts —
// proxy di Next 16 berjalan Node runtime, jadi import service di sini aman.
//
// Hanya proxy yang boleh merotasi ("rotate"): auth() di route handler/Server Component
// membuang Set-Cookie, sehingga token baru hilang dan token lama dianggap replay.
// Di luar proxy sesi cukup diverifikasi ("verify").
export type SessionMode = "rotate" | "verify";

export const createAuthConfig = (sessionMode: SessionMode) =>
  ({
    pages: { signIn: "/login" },
    session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 }, // amplop cookie 7 hari (D5)
    providers: [
      Credentials({
        credentials: {
          email: { label: "Email" },
          password: { label: "Password", type: "password" },
        },
        authorize: async (credentials) => {
          const parsed = loginSchema.safeParse(credentials);
          if (!parsed.success) return null;
          try {
            return await authorizeCredentials(parsed.data);
          } catch {
            return null;
          }
        },
      }),
      Google({
        // Penautan via email hanya aman karena signIn callback menolak profil
        // dengan email_verified=false sebelum linking dieksekusi.
        allowDangerousEmailAccountLinking: true,
      }),
      GitHub({
        allowDangerousEmailAccountLinking: true,
        // Bawaan GitHub memakai email publik tanpa cek verifikasi — pakai endpoint
        // /user/emails agar flag verified ikut ke signIn callback.
        userinfo: {
          url: "https://api.github.com/user",
          async request({ tokens }: { tokens: { access_token?: string } }) {
            if (!tokens.access_token) throw new Error("Token akses GitHub tidak tersedia.");
            const headers = {
              Authorization: `Bearer ${tokens.access_token}`,
              "User-Agent": "task-management",
            };
            const profile = (await fetch("https://api.github.com/user", { headers }).then((res) => {
              if (!res.ok) throw new Error("Gagal mengambil profil GitHub.");
              return res.json() as Promise<Record<string, unknown>>;
            })) as { email?: string | null; email_verified?: boolean };
            const emails = await fetch("https://api.github.com/user/emails", { headers })
              .then((res) => (res.ok ? (res.json() as Promise<unknown>) : []))
              .catch(() => [] as unknown);
            const list = Array.isArray(emails)
              ? (emails as Array<{ email: string; primary: boolean; verified: boolean }>)
              : [];
            const primary =
              list.find((e) => e.primary && e.verified) ?? list.find((e) => e.verified);
            profile.email = primary?.email ?? null;
            profile.email_verified = Boolean(primary);
            return profile;
          },
        },
      }),
    ],
    events: {
      // Logout: action signout memanggil event ini dengan token JWT (strategi jwt) —
      // raw refresh token di dalam JWE dicabut di sini (acceptance criteria logout).
      async signOut(message) {
        const token = "token" in message ? message.token : null;
        if (token?.rfg) await revokeRefreshToken(token.rfg);
      },
    },
    callbacks: {
      async signIn({ account, profile }) {
        if (!account) return true; // credentials
        // Email harus terverifikasi provider sebelum boleh ditautkan via email.
        const verified = (profile as { email_verified?: boolean } | null)?.email_verified;
        if (account.provider === "google" || account.provider === "github") {
          return verified === true;
        }
        return true;
      },
      jwt: async ({ token, user }) => {
        if (user) {
          // Sign-in (credentials maupun OAuth): simpan id+role, lalu terbitkan refresh token.
          const dbUser = user.id ? await findUserById(user.id) : null;
          if (dbUser) {
            token.id = dbUser.id;
            token.role = dbUser.role.name;
            const issued = await issueRefreshToken(dbUser.id);
            token.rfg = issued.raw;
            token.rfe = Math.floor(issued.sessionExpiresAt.getTime() / 1000);
          }
          return token;
        }
        // Penanda per-request; tidak boleh terbawa dari cookie sebelumnya.
        delete token.rotated;
        // Sesi mati tetap mati: mencoba lagi akan mencabut sesi baru user berulang kali.
        if (token.err) return token;
        // Sesi lama P2 (tanpa refresh token): biarkan sampai cookie habis.
        if (!token.rfe || !token.rfg) return token;
        if (Date.now() < token.rfe * 1000) return token;

        if (sessionMode === "verify") {
          try {
            const usable = await isRefreshTokenUsable(token.id ?? "", token.rfg);
            if (!usable) token.err = "SessionExpired";
          } catch (error) {
            // Bukan 401: requireActor() tetap query DB dan melaporkan gangguannya sebagai 500.
            console.error("[auth] verifikasi sesi gagal:", error);
          }
          return token;
        }
        try {
          const rotated = await rotateRefreshToken(token.id ?? "", token.rfg);
          if (!rotated) return token; // dalam grace — tanpa error
          token.rfg = rotated.raw;
          token.rfe = Math.floor(rotated.sessionExpiresAt.getTime() / 1000);
          token.rotated = true;
        } catch (error) {
          // Gangguan DB sesaat bukan alasan mengakhiri sesi.
          if (error instanceof UnauthorizedError) token.err = "SessionExpired";
          else console.error("[auth] rotasi sesi gagal:", error);
        }
        return token;
      },
      session({ session, token }) {
        if (token.id) session.user.id = token.id;
        if (token.role) session.user.role = token.role;
        if (token.err) session.err = token.err;
        if (token.rotated) session.rotated = true;
        return session;
      },
    },
  }) satisfies NextAuthConfig;
