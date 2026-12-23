import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const api = vi.hoisted(() => ({
  apiGet: vi.fn(),
  apiPatch: vi.fn(),
  apiPost: vi.fn(),
  apiDelete: vi.fn(),
}));
vi.mock("@/lib/api/client", () => api);
vi.mock("next-auth/react", () => ({ signOut: vi.fn() }));

import { UserManagement } from "@/components/features/users/user-management";
import { CurrentUserProvider } from "@/components/layout/current-user";
import { QueryProvider } from "@/components/layout/query-provider";
import { ApiError } from "@/lib/api/errors";
import type { UserDTO } from "@/server/dto/user-dto";

const base = { username: "x", avatarUrl: null, createdAt: "2026-01-01T00:00:00.000Z" };
const admin: UserDTO = {
  ...base,
  id: "a",
  name: "Ani Admin",
  email: "ani@test.dev",
  role: "Admin",
};
const budi: UserDTO = { ...base, id: "b", name: "Budi", email: "budi@test.dev", role: "Member" };

function renderPage() {
  render(
    <QueryProvider>
      <CurrentUserProvider value={{ ...admin, permissions: ["user:manage"] }}>
        <UserManagement />
      </CurrentUserProvider>
    </QueryProvider>,
  );
}

beforeEach(() => vi.resetAllMocks());

describe("UserManagement", () => {
  it("akun sendiri tidak bisa diubah atau dihapus", async () => {
    api.apiGet.mockResolvedValue([admin, budi]);
    renderPage();
    expect(await screen.findByRole("combobox", { name: "Role Budi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hapus Budi" })).toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Role Ani Admin" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hapus Ani Admin" })).not.toBeInTheDocument();
  });

  it("hapus butuh konfirmasi yang menjelaskan pengalihan data", async () => {
    api.apiGet.mockResolvedValue([admin, budi]);
    api.apiDelete.mockResolvedValue({ id: "b" });
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: "Hapus Budi" }));
    const dialog = await screen.findByRole("dialog", { name: "Hapus Budi?" });
    expect(dialog).toHaveTextContent("dialihkan ke kamu");
    expect(api.apiDelete).not.toHaveBeenCalled();
    await userEvent.click(within(dialog).getByRole("button", { name: "Hapus user" }));
    await waitFor(() => expect(api.apiDelete).toHaveBeenCalledWith("/users/b"));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("403 → Tidak punya akses tanpa tombol coba lagi", async () => {
    api.apiGet.mockRejectedValue(new ApiError("FORBIDDEN", 403, "Ditolak"));
    renderPage();
    expect(await screen.findByText("Tidak punya akses")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Coba lagi" })).not.toBeInTheDocument();
  });

  it("daftar kosong punya state sendiri", async () => {
    api.apiGet.mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText("Belum ada user")).toBeInTheDocument();
  });
});
