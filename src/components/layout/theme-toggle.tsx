"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // Ikon dipilih lewat CSS karena tema belum diketahui saat render di server.
  return (
    <Button
      variant="outline"
      size="icon"
      className="border-border bg-background"
      aria-label="Ganti tema terang/gelap"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Moon aria-hidden className="dark:hidden" strokeWidth={1.75} />
      <Sun aria-hidden className="hidden dark:block" strokeWidth={1.75} />
    </Button>
  );
}
