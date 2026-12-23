"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderKanban, LayoutDashboard, Settings, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CurrentUserDTO } from "@/server/session";

type NavItem = { href: string; label: string; icon: LucideIcon; permission?: string };

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Menu",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/projects", label: "Project", icon: FolderKanban },
    ],
  },
  {
    label: "Admin",
    items: [{ href: "/settings", label: "Pengaturan", icon: Settings, permission: "user:manage" }],
  },
];

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-[0.8rem] font-semibold tracking-tight text-primary-foreground ring-4 ring-primary/15"
      >
        TM
      </span>
      <span className="text-base font-semibold tracking-tight">Task Management</span>
    </span>
  );
}

// Isi sidebar dipakai dua kali: panel tetap di desktop dan drawer di layar kecil.
export function SidebarContent({
  user,
  onNavigate,
}: {
  user: CurrentUserDTO;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      ({ permission }) => !permission || user.permissions.includes(permission),
    ),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="flex h-full flex-col gap-8 overflow-y-auto bg-sidebar px-4 py-5 text-sidebar-foreground">
      <BrandMark className="h-10 px-2 text-foreground" />

      <nav aria-label="Menu utama" className="flex flex-1 flex-col gap-7">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-xs font-medium tracking-[0.06em] text-sidebar-foreground/85 uppercase">
              {group.label}
            </p>
            <ul className="flex flex-col gap-1">
              {group.items.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <li key={href} className="relative">
                    {active ? (
                      <span
                        aria-hidden
                        className="absolute top-1/2 -left-4 h-6 w-1 -translate-y-1/2 rounded-r-full bg-sidebar-primary"
                      />
                    ) : null}
                    <Link
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                        active
                          ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground shadow-[0_1px_2px_0_oklch(0.2_0.012_160/5%)]"
                          : "hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <Icon
                        aria-hidden
                        className={cn("size-5", active && "text-sidebar-primary")}
                        strokeWidth={1.75}
                      />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}
