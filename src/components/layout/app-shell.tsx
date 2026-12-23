"use client";

import { useState, type ReactNode } from "react";
import { Menu } from "lucide-react";
import { CurrentUserProvider } from "@/components/layout/current-user";
import { SidebarContent } from "@/components/layout/sidebar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { CurrentUserDTO } from "@/server/session";

export function AppShell({ user, children }: { user: CurrentUserDTO; children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const firstName = user.name.split(/\s+/)[0];

  return (
    <div className="min-h-dvh lg:pl-60">
      <a
        href="#konten"
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Lewati ke konten
      </a>

      <aside className="fixed inset-y-0 left-0 hidden w-60 lg:block">
        <SidebarContent user={user} />
      </aside>

      <header className="sticky top-0 z-30 bg-background/95 px-3 pt-3 sm:px-4 lg:pt-4 lg:pr-5 lg:pl-0">
        <div className="flex h-16 items-center gap-2 rounded-2xl border bg-card px-3 sm:px-4">
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Buka menu">
                <Menu aria-hidden strokeWidth={1.75} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" showCloseButton={false} className="w-64 border-0 p-0">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Navigasi aplikasi</SheetDescription>
              <SidebarContent user={user} onNavigate={() => setDrawerOpen(false)} />
            </SheetContent>
          </Sheet>
          <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
            Halo, <span className="font-medium text-foreground">{firstName}</span>
          </p>
          <ThemeToggle />
          <UserMenu user={user} />
        </div>
      </header>

      <main
        id="konten"
        tabIndex={-1}
        className="px-3 pt-6 pb-10 outline-none sm:px-4 lg:pt-8 lg:pr-5 lg:pl-0"
      >
        <CurrentUserProvider value={user}>{children}</CurrentUserProvider>
      </main>
    </div>
  );
}
