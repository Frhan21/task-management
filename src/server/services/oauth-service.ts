import { randomBytes } from "node:crypto";
import { prisma } from "@/server/db";
import { ConflictError, UnauthorizedError } from "@/server/errors";
import { findRoleByName } from "@/server/repositories/user-repository";

// Pembuatan user dari profil OAuth pertama kali (dipanggil Adapter.createUser).
// Satu email = satu user (DOMAIN §2.9): user dengan email sama ditautkan lewat
// adapter (getUserByEmail), jadi di sini selalu pembuatan user baru.

const USERNAME_MAX = 24; // sisakan ruang suffix `_<hex4>` dalam batas 30

function sanitizeUsername(raw: string) {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/_{2,}/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, USERNAME_MAX);
  return cleaned.length >= 3 ? cleaned : `user_${randomBytes(2).toString("hex")}`;
}

function isUniqueViolation(error: unknown): error is { code: string; meta?: unknown } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

// Prisma 7: meta.target bisa berupa nama index ("users_email_key") atau daftar kolom.
function uniqueTarget(error: { meta?: unknown }) {
  return JSON.stringify(error.meta ?? "");
}

// Email saat mendaftar tidak diverifikasi, jadi password bisa dibuat orang yang bukan pemilik email.
// Provider sudah memverifikasinya: begitu ditautkan, password dan semua sesi lama tidak berlaku.
export async function linkOAuthAccount(account: {
  userId: string;
  type: string;
  provider: string;
  providerAccountId: string;
  scope: string | null;
}) {
  await prisma.$transaction(async (tx) => {
    await tx.account.create({ data: account });
    const { count } = await tx.user.updateMany({
      where: { id: account.userId, passwordHash: { not: null } },
      data: { passwordHash: null },
    });
    // Dihapus, bukan direvoke: token revoked yang dipakai lagi dianggap replay dan mencabut semua
    // sesi, sehingga perangkat lama bisa mengeluarkan pemilik yang sah.
    if (count > 0) await tx.refreshToken.deleteMany({ where: { userId: account.userId } });
  });
}

export async function createOAuthUser(input: {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}) {
  if (!input.email) {
    throw new UnauthorizedError("Provider tidak memberikan email terverifikasi.");
  }
  const memberRole = await findRoleByName("Member");
  if (!memberRole) {
    throw new ConflictError("Role Member belum tersedia — jalankan seed database.");
  }

  const name = input.name?.trim() || input.email.split("@")[0];
  const base = sanitizeUsername(name);
  for (let attempt = 0; attempt < 5; attempt++) {
    const username = attempt === 0 ? base : `${base}_${randomBytes(2).toString("hex")}`;
    try {
      return await prisma.user.create({
        data: {
          email: input.email,
          username,
          name,
          avatarUrl: input.image ?? null,
          roleId: memberRole.id,
        },
        include: { role: true },
      });
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
      const target = uniqueTarget(error);
      if (target.includes("users_email_key") || /\bemail\b/i.test(target)) {
        throw new ConflictError("Email sudah terdaftar.", { email: "Email sudah terdaftar." });
      }
      // Tabrakan username → coba suffix lain.
    }
  }
  throw new ConflictError("Gagal membuat username unik — coba lagi.");
}
