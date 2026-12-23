import type { DefaultSession } from "next-auth";

// Augmentasi tipe: id & role disisipkan ke token/session oleh callback authConfig.
// rfg = raw refresh token (hanya hidup di dalam JWE), rfe = epoch kedaluwarsa sesi,
// err = penanda sesi mati (rotasi gagal di luar grace), rotated = token dirotasi pada
// request ini sehingga cookie baru harus sampai ke browser.
declare module "next-auth" {
  interface Session {
    user: { id: string; role: string } & DefaultSession["user"];
    err?: string;
    rotated?: boolean;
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
    rfg?: string;
    rfe?: number;
    err?: string;
    rotated?: boolean;
  }
}
