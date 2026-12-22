import NextAuth from "next-auth";
import { authConfig } from "@/server/auth.config";
import { appPrismaAdapter } from "@/server/auth-adapter";

// Konfigurasi penuh Auth.js: base config + adapter kustom untuk tabel accounts.
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: appPrismaAdapter(),
});
