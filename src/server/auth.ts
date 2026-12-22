import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { authConfig } from "@/server/auth.config";
import { prisma } from "@/server/db";

// Konfigurasi penuh Auth.js: base config + adapter Prisma (dipakai P3 OAuth
// untuk tabel accounts). P2 hanya Credentials, jadi adapter belum menulis DB.
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
});
