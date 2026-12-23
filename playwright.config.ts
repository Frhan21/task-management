import { defineConfig, devices } from "@playwright/test";
import { config } from "dotenv";

// Akun demo E2E memakai SEED_DEMO_PASSWORD yang sama dengan prisma/seed.ts.
config({ path: ".env.local", quiet: true });

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "html" : "list",
  webServer: {
    // CI sudah menjalankan `bun run build` sebelum E2E — pakai server production
    // supaya tidak ada kompilasi on-demand yang lambat seperti di `next dev`.
    command: process.env.CI ? "bun run start" : "bun run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  // DB develop ada di Neon: login melewati beberapa query jarak jauh.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
