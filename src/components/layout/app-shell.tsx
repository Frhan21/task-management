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

      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background px-4 sm:px-6 lg:px-8">
        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" aria-label="Buka menu">
              <Menu aria-hidden strokeWidth={1.75} />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" showCloseButton={false} className="w-60 border-0 p-0">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SheetDescription className="sr-only">Navigasi aplikasi</SheetDescription>
            <SidebarContent user={user} onNavigate={() => setDrawerOpen(false)} />
          </SheetContent>
        </Sheet>
        <p className="min-w-0 flex-1 truncate text-sm">
          Halo, <span className="font-medium">{user.name}</span>
        </p>
        <ThemeToggle />
        <UserMenu user={user} />
      </header>

      <main id="konten" tabIndex={-1} className="p-4 outline-none sm:p-6 lg:p-8">
        <CurrentUserProvider value={user}>{children}</CurrentUserProvider>
      </main>
    </div>
  );
}
