// Prisma 7 tidak memuat .env otomatis. Env app disatukan di .env.local (satu sumber
// untuk CLI Prisma dan runtime app) — lihat docs/issue/db-auth-foundation.
import { config } from "dotenv";
config({ path: ".env.local" });

import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "bun prisma/seed.ts",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
