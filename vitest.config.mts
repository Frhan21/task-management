import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.{test,spec}.{ts,tsx}"],
    // next-auth mengimpor "next/server" tanpa ekstensi — perlu di-resolve oleh Vite.
    server: { deps: { inline: ["next-auth"] } },
    // Query pertama ke Neon bisa cold-start > 5s (default) — longgarkan.
    testTimeout: 30_000,
  },
});
