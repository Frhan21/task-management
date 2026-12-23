import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/server/db";
import { UnauthorizedError } from "@/server/errors";

// Model sesi (keputusan sesi perancangan P3): akses JWT pendek — idleness 15
// menit — dan refresh token berumur 7 hari yang hanya disimpan sebagai hash
// SHA-256 di tabel refresh_token. Raw token hanya hidup di dalam JWE cookie.
const SESSION_IDLE_SECONDS = 15 * 60;
const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;
// Grace rotasi: request paralel bisa memakai token lama yang baru direvoke
// (pemenang race belum sempat men-set cookie baru ke browser). Di luar grace,
// pakai-ulang dianggap replay → semua refresh token user dicabut.
const ROTATION_GRACE_MS = 30_000;

export function hashToken(raw: string) {
  return createHash("sha256").update(raw).digest("hex");
}

export type IssuedToken = { raw: string; sessionExpiresAt: Date };

async function persistRefreshToken(userId: string): Promise<IssuedToken> {
  const raw = randomBytes(32).toString("base64url");
  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(raw),
      expiresAt: new Date(Date.now() + REFRESH_TTL_SECONDS * 1000),
    },
  });
  return { raw, sessionExpiresAt: new Date(Date.now() + SESSION_IDLE_SECONDS * 1000) };
}

export async function issueRefreshToken(userId: string): Promise<IssuedToken> {
  return persistRefreshToken(userId);
}

// Rotasi: token lama direvoke (conditional update — kalah race → null), token
// baru diterbitkan. null berarti "abaikan putaran ini, jangan tandai error".
export async function rotateRefreshToken(userId: string, raw: string): Promise<IssuedToken | null> {
  const now = Date.now();
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(raw) } });
  if (!stored || stored.userId !== userId) {
    throw new UnauthorizedError("Sesi tidak valid atau kedaluwarsa.");
  }
  if (stored.revokedAt) {
    if (now - stored.revokedAt.getTime() <= ROTATION_GRACE_MS) return null;
    // Replay di luar grace: tanda kompromi — cabut seluruh sesi user.
    await prisma.refreshToken.updateMany({
      where: { userId: stored.userId, revokedAt: null },
      data: { revokedAt: new Date(now) },
    });
    throw new UnauthorizedError("Sesi tidak valid atau kedaluwarsa.");
  }
  if (stored.expiresAt.getTime() <= now) {
    throw new UnauthorizedError("Sesi tidak valid atau kedaluwarsa.");
  }
  const revoked = await prisma.refreshToken.updateMany({
    where: { id: stored.id, revokedAt: null },
    data: { revokedAt: new Date(now) },
  });
  if (revoked.count === 0) return null;
  return persistRefreshToken(userId);
}

// Cek tanpa efek samping untuk pembacaan sesi di luar proxy. Token yang baru dirotasi proxy
// pada request yang sama masih diterima selama grace.
export async function isRefreshTokenUsable(userId: string, raw: string): Promise<boolean> {
  const now = Date.now();
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(raw) } });
  if (!stored || stored.userId !== userId || stored.expiresAt.getTime() <= now) return false;
  return !stored.revokedAt || now - stored.revokedAt.getTime() <= ROTATION_GRACE_MS;
}

export async function revokeRefreshToken(raw: string) {
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(raw), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
