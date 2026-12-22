import type { DefaultSession } from "next-auth";

// Augmentasi tipe: id & role disisipkan ke token/session oleh callback authConfig.
declare module "next-auth" {
  interface Session {
    user: { id: string; role: string } & DefaultSession["user"];
  }

  interface User {
    id?: string;
    role?: string;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id?: string;
    role?: string;
  }
}
