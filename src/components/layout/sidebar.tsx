"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderKanban, LayoutDashboard, Settings, type LucideIcon } from "lucide-react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { cn } from "@/lib/utils";
import type { CurrentUserDTO } from "@/server/session";

type NavItem = { href: string; label: string; icon: LucideIcon; permission?: string };

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Kerja",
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
    <div className="flex h-full flex-col gap-6 overflow-y-auto bg-sidebar p-4 text-sidebar-foreground">
      <div className="flex h-10 items-center gap-3 px-2">
        <span
          aria-hidden
          className="grid size-9 shrink-0 place-items-center rounded-full bg-sidebar-foreground text-sm font-semibold text-sidebar"
        >
          TM
        </span>
        <span className="font-heading text-base font-semibold tracking-tight">Task Management</span>
      </div>

      <nav aria-label="Menu utama" className="flex flex-1 flex-col gap-5">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-3 text-[0.72rem] font-medium tracking-[0.12em] text-sidebar-foreground/60 uppercase">
              {group.label}
            </p>
            <ul className="flex flex-col gap-1">
              {group.items.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-10 items-center gap-3 rounded-md px-3 text-sm transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                        active
                          ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <Icon aria-hidden className="size-4.5" strokeWidth={1.75} />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="flex items-center gap-3 border-t border-sidebar-border px-2 pt-4">
        <UserAvatar name={user.name} avatarUrl={user.avatarUrl} />
        <div className="min-w-0 text-sm">
          <p className="truncate font-medium">{user.name}</p>
          <p className="truncate text-xs text-sidebar-foreground/70">{user.role}</p>
        </div>
      </div>
    </div>
  );
}
