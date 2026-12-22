import type { Adapter, AdapterUser } from "next-auth/adapters";
import { prisma } from "@/server/db";
import { createOAuthUser } from "@/server/services/oauth-service";

// Adapter kustom menggantikan @auth/prisma-adapter: skema kita tidak punya
// model Session/VerificationToken, User wajib roleId + username (tanpa
// image/emailVerified), dan linkAccount bawaan menulis key snake_case.
// Strategi sesi JWT hanya butuh method-method di bawah (alur OAuth +
// penautan via email — lihat docs/issue/oauth-login/spec.md).
export function appPrismaAdapter(): Adapter {
  return {
    async getUserByAccount({ provider, providerAccountId }) {
      const account = await prisma.account.findUnique({
        where: { provider_providerAccountId: { provider, providerAccountId } },
        include: { user: true },
      });
      return account ? toAdapterUser(account.user) : null;
    },

    async getUserByEmail(email) {
      const user = await prisma.user.findUnique({ where: { email } });
      return user ? toAdapterUser(user) : null;
    },

    // id (uuid provider) dan emailVerified dari Auth.js dibuang — kolom users.id
    // memakai UUID sendiri dan skema kita tidak menyimpan emailVerified.
    async createUser(data) {
      const user = await createOAuthUser({
        name: data.name ?? null,
        email: data.email ?? null,
        image: data.image ?? null,
      });
      return toAdapterUser(user);
    },

    // Keputusan: token akses/refresh/id provider TIDAK disimpan — v1 tidak
    // memanggil API provider atas nama user, jadi tidak ada token sensitif di DB.
    async linkAccount({ userId, type, provider, providerAccountId, scope }) {
      await prisma.account.create({
        data: {
          userId,
          type: type ?? "oauth",
          provider,
          providerAccountId,
          scope: scope ?? null,
        },
      });
    },
  };
}

function toAdapterUser(user: {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}): AdapterUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.avatarUrl,
    emailVerified: null,
  };
}
