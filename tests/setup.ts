import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { config } from "dotenv";
// Prisma 7 tidak memuat .env otomatis — env diambil dari .env.local sebelum
// modul test (mis. src/server/db.ts) dievaluasi.
config({ path: ".env.local" });

afterEach(() => {
  cleanup();
});
