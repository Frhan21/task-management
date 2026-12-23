import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { signOut, setTheme } = vi.hoisted(() => ({ signOut: vi.fn(), setTheme: vi.fn() }));
vi.mock("next-auth/react", () => ({ signOut }));
vi.mock("next/navigation", () => ({ usePathname: () => "/projects/p1" }));
vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "light", setTheme }) }));

import { AppShell } from "@/components/layout/app-shell";
import type { CurrentUserDTO } from "@/server/session";

const member: CurrentUserDTO = {
  id: "u1",
  email: "budi@test.dev",
  username: "budi",
  name: "Budi Santoso",
  avatarUrl: null,
  role: "Member",
  createdAt: "2026-01-01T00:00:00.000Z",
  permissions: ["project:create"],
};

beforeEach(() => {
  vi.clearAllMocks();
  signOut.mockResolvedValue(undefined);
});

describe("AppShell", () => {
  it("menandai menu aktif dan menyembunyikan Pengaturan dari Member", () => {
    render(<AppShell user={member}>isi</AppShell>);
    expect(screen.getByRole("link", { name: "Project" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current");
    expect(screen.queryByRole("link", { name: "Pengaturan" })).not.toBeInTheDocument();
  });

  it("menampilkan Pengaturan untuk pemilik user:manage", () => {
    render(<AppShell user={{ ...member, permissions: ["user:manage"] }}>isi</AppShell>);
    expect(screen.getByRole("link", { name: "Pengaturan" })).toHaveAttribute("href", "/settings");
  });

  it("drawer memindahkan fokus, ditutup ESC, dan mengembalikan fokus", async () => {
    const user = userEvent.setup();
    render(<AppShell user={member}>isi</AppShell>);
    const trigger = screen.getByRole("button", { name: "Buka menu" });
    await user.click(trigger);
    const drawer = await screen.findByRole("dialog", { name: "Menu" });
    expect(drawer).toContainElement(document.activeElement as HTMLElement);
    expect(within(drawer).getByRole("link", { name: "Project" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("mengganti tema dan keluar ke /login", async () => {
    const user = userEvent.setup();
    render(<AppShell user={member}>isi</AppShell>);
    await user.click(screen.getByRole("button", { name: "Ganti tema terang/gelap" }));
    expect(setTheme).toHaveBeenCalledWith("dark");
    await user.click(screen.getByRole("button", { name: "Menu profil" }));
    await user.click(await screen.findByRole("menuitem", { name: "Keluar" }));
    await waitFor(() => expect(signOut).toHaveBeenCalledWith({ callbackUrl: "/login" }));
  });
});
