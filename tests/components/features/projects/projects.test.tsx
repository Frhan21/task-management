import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { api, push } = vi.hoisted(() => ({
  api: { apiGet: vi.fn(), apiPatch: vi.fn(), apiPost: vi.fn(), apiDelete: vi.fn() },
  push: vi.fn(),
}));
vi.mock("@/lib/api/client", () => api);
vi.mock("next-auth/react", () => ({ signOut: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(),
}));
// Papan task diuji sendiri di features/tasks.
vi.mock("@/components/features/tasks/project-tasks", () => ({ ProjectTasks: () => null }));

import { ProjectDetail } from "@/components/features/projects/project-detail";
import { ProjectList } from "@/components/features/projects/project-list";
import { QueryProvider } from "@/components/layout/query-provider";
import { ApiError } from "@/lib/api/errors";
import type { ProjectDetailDTO, ProjectDTO } from "@/server/dto/project-dto";

const at = "2026-01-01T00:00:00.000Z";
const project: ProjectDTO = {
  id: "p1",
  ownerId: "u1",
  name: "Rilis Q1",
  description: null,
  owner: { id: "u1", name: "Ani", username: "ani", avatarUrl: null },
  memberCount: 2,
  taskCount: 1,
  createdAt: at,
  updatedAt: at,
};
const person = (id: string, name: string, role: "OWNER" | "MEMBER") => ({
  id: `m-${id}`,
  userId: id,
  role,
  joinedAt: at,
  user: { id, name, email: `${id}@test.dev`, username: id, avatarUrl: null },
});
const detail: ProjectDetailDTO = {
  ...project,
  canManage: true,
  members: [person("u1", "Ani", "OWNER"), person("u2", "Budi", "MEMBER")],
};

const show = (node: ReactNode) => render(<QueryProvider>{node}</QueryProvider>);

beforeEach(() => vi.resetAllMocks());

describe("ProjectList", () => {
  it("dari kosong: buat project, lalu daftar dimuat ulang", async () => {
    api.apiGet.mockResolvedValueOnce([]).mockResolvedValue([project]);
    api.apiPost.mockResolvedValue(project);
    show(<ProjectList />);
    expect(await screen.findByText("Belum ada project")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Buat project" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Buat project" }));
    expect(await within(dialog).findByText("Nama project wajib diisi")).toBeInTheDocument();
    expect(api.apiPost).not.toHaveBeenCalled();

    await userEvent.type(within(dialog).getByLabelText("Nama project"), "Rilis Q1");
    await userEvent.click(within(dialog).getByRole("button", { name: "Buat project" }));
    expect(await screen.findByRole("link", { name: /Rilis Q1/ })).toHaveAttribute(
      "href",
      "/projects/p1",
    );
    expect(api.apiPost).toHaveBeenCalledWith("/projects", { name: "Rilis Q1", description: null });
  });

  it("dialog tidak bisa ditutup selama menyimpan", async () => {
    let finish = (value: ProjectDTO): void => void value;
    api.apiGet.mockResolvedValue([project]);
    api.apiPost.mockReturnValue(new Promise<ProjectDTO>((resolve) => (finish = resolve)));
    show(<ProjectList />);
    await userEvent.click(await screen.findByRole("button", { name: "Buat project" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText("Nama project"), "Baru{Enter}");
    await waitFor(() => expect(api.apiPost).toHaveBeenCalled());
    await userEvent.keyboard("{Escape}");
    expect(dialog).toBeInTheDocument();
    finish(project);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("gagal memuat → pesan dan coba lagi", async () => {
    api.apiGet
      .mockRejectedValueOnce(new ApiError("CONFLICT", 409, "Gagal memuat."))
      .mockResolvedValue([project]);
    show(<ProjectList />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Gagal memuat.");
    await userEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(await screen.findByRole("link", { name: /Rilis Q1/ })).toBeInTheDocument();
  });
});

describe("ProjectDetail", () => {
  it("anggota biasa tidak melihat tombol kelola", async () => {
    api.apiGet.mockResolvedValue({ ...detail, canManage: false });
    show(<ProjectDetail projectId="p1" />);
    await screen.findByRole("heading", { name: "Rilis Q1" });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Email anggota")).not.toBeInTheDocument();
  });

  it.each([
    [403, "Tidak punya akses"],
    [404, "Tidak ditemukan"],
  ])("status %i → %s", async (status, text) => {
    api.apiGet.mockRejectedValue(new ApiError("X", status, "pesan"));
    show(<ProjectDetail projectId="p1" />);
    expect(await screen.findByText(text)).toBeInTheDocument();
  });

  it("refresh latar belakang gagal → data dan form tetap ada", async () => {
    api.apiGet.mockResolvedValue(detail);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ProjectDetail projectId="p1" />
      </QueryClientProvider>,
    );
    await userEvent.click(await screen.findByRole("button", { name: "Ubah" }));
    await screen.findByRole("dialog");
    api.apiGet.mockRejectedValue(new ApiError("X", 409, "gangguan"));
    await act(() => client.invalidateQueries());
    expect(api.apiGet.mock.calls.filter(([url]) => url === "/projects/p1")).toHaveLength(2);
    expect(screen.getByRole("dialog", { name: "Ubah project" })).toBeInTheDocument();
  });

  it("hapus project lewat konfirmasi lalu kembali ke daftar", async () => {
    api.apiGet.mockResolvedValue(detail);
    api.apiDelete.mockResolvedValue({ id: "p1" });
    show(<ProjectDetail projectId="p1" />);
    await userEvent.click(await screen.findByRole("button", { name: "Hapus" }));
    await userEvent.click(await screen.findByRole("button", { name: "Hapus project" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/projects"));
    expect(api.apiDelete).toHaveBeenCalledWith("/projects/p1");
  });

  it("error tambah anggota tampil di field email", async () => {
    api.apiGet.mockResolvedValue(detail);
    api.apiPost.mockRejectedValue(
      new ApiError("NOT_FOUND", 404, "User tidak ditemukan.", { email: "Email belum terdaftar." }),
    );
    show(<ProjectDetail projectId="p1" />);
    const field = await screen.findByLabelText("Email anggota");
    await userEvent.type(field, "siapa@test.dev");
    await userEvent.click(screen.getByRole("button", { name: "Tambah anggota" }));
    expect(await screen.findByText("Email belum terdaftar.")).toBeInTheDocument();
    expect(field).toHaveAccessibleDescription("Email belum terdaftar.");
  });

  it("hanya anggota non-Owner yang bisa dihapus", async () => {
    api.apiGet.mockResolvedValue(detail);
    api.apiDelete.mockResolvedValue({ userId: "u2" });
    show(<ProjectDetail projectId="p1" />);
    const remove = await screen.findByRole("button", { name: "Hapus Budi dari project" });
    expect(
      screen.queryByRole("button", { name: "Hapus Ani dari project" }),
    ).not.toBeInTheDocument();
    await userEvent.click(remove);
    await userEvent.click(await screen.findByRole("button", { name: "Hapus anggota" }));
    await waitFor(() => expect(api.apiDelete).toHaveBeenCalledWith("/projects/p1/members/u2"));
  });
});
