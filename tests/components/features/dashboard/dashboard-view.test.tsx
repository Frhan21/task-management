import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { api, push } = vi.hoisted(() => ({
  api: { apiGet: vi.fn(), apiPatch: vi.fn(), apiPost: vi.fn(), apiDelete: vi.fn() },
  push: vi.fn(),
}));
vi.mock("@/lib/api/client", () => api);
vi.mock("next-auth/react", () => ({ signOut: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

import { DashboardView } from "@/components/features/dashboard/dashboard-view";
import { CurrentUserProvider } from "@/components/layout/current-user";
import { QueryProvider } from "@/components/layout/query-provider";
import type { DashboardSummaryDTO, DashboardTaskDTO, Paginated } from "@/server/dto/dashboard-dto";
import type { CurrentUserDTO } from "@/server/session";

const user: CurrentUserDTO = {
  id: "u1",
  email: "ani@test.dev",
  username: "ani",
  name: "Ani Wijaya",
  avatarUrl: null,
  role: "Member",
  createdAt: "2026-01-01T00:00:00.000Z",
  permissions: ["project:create"],
};

const task = (
  id: string,
  title: string,
  over: Partial<DashboardTaskDTO> = {},
): DashboardTaskDTO => ({
  id,
  title,
  status: "TODO",
  priority: "MEDIUM",
  dueDate: "2026-03-11",
  project: { id: "p1", name: "Rilis Q1" },
  ...over,
});

const summary: DashboardSummaryDTO = {
  today: "2026-03-10",
  projectCount: 2,
  totalTasks: 10,
  byStatus: { TODO: 4, IN_PROGRESS: 3, IN_REVIEW: 1, DONE: 2 },
  overdue: 1,
  dueThisWeek: [
    { date: "2026-03-10", count: 2 },
    { date: "2026-03-11", count: 1 },
    { date: "2026-03-12", count: 0 },
    { date: "2026-03-13", count: 0 },
    { date: "2026-03-14", count: 0 },
    { date: "2026-03-15", count: 0 },
    { date: "2026-03-16", count: 0 },
  ],
  upcoming: [task("t1", "Siapkan demo", { status: "IN_PROGRESS", dueDate: "2026-03-10" })],
};

const page = (
  items: DashboardTaskDTO[],
  n: number,
  pageCount: number,
): Paginated<DashboardTaskDTO> => ({
  items,
  page: n,
  pageSize: 6,
  total: pageCount * 6,
  pageCount,
});

function respond(overrides: { summary?: DashboardSummaryDTO } = {}) {
  api.apiGet.mockImplementation((url: string, params?: { page: number }) => {
    if (url === "/dashboard/summary") return Promise.resolve(overrides.summary ?? summary);
    if (url === "/projects") return Promise.resolve([]);
    if (url === "/me/tasks") {
      return Promise.resolve(
        params?.page === 2
          ? page([task("t9", "Tulis catatan rilis")], 2, 2)
          : page([task("t2", "Review PR login", { status: "IN_REVIEW", priority: "HIGH" })], 1, 2),
      );
    }
    return Promise.reject(new Error(`URL tak terduga: ${url}`));
  });
}

const show = (node: ReactNode) =>
  render(
    <QueryProvider>
      <CurrentUserProvider value={user}>{node}</CurrentUserProvider>
    </QueryProvider>,
  );

beforeEach(() => vi.resetAllMocks());

describe("DashboardView", () => {
  it("menampilkan ringkasan dari data API", async () => {
    respond();
    show(<DashboardView />);

    const stats = await screen.findByRole("list", { name: "Ringkasan task" });
    expect(within(stats).getByText("10")).toBeInTheDocument();
    expect(within(stats).getByText("di 2 project")).toBeInTheDocument();
    expect(within(stats).getByText("20% dari semua task")).toBeInTheDocument();

    const week = screen.getByRole("region", { name: "Tenggat 7 hari ke depan" });
    expect(within(week).getByText(/\(hari ini\): 2 task/)).toBeInTheDocument();

    const progress = screen.getByRole("region", { name: "Progress" });
    expect(within(progress).getByText("20%")).toBeInTheDocument();

    const upcoming = screen.getByRole("region", { name: "Tenggat dekat" });
    expect(within(upcoming).getByText("1 lewat tenggat")).toBeInTheDocument();
    expect(within(upcoming).getByRole("link", { name: /Siapkan demo/ })).toHaveAttribute(
      "href",
      "/projects/p1",
    );
  });

  it("tabel task saya berpindah halaman lewat server", async () => {
    respond();
    const actor = userEvent.setup();
    show(<DashboardView />);

    expect(await screen.findByRole("link", { name: "Review PR login" })).toBeInTheDocument();
    expect(screen.getByText("Halaman 1 dari 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Halaman sebelumnya" })).toBeDisabled();

    await actor.click(screen.getByRole("button", { name: "Halaman berikutnya" }));
    expect(await screen.findByRole("link", { name: "Tulis catatan rilis" })).toBeInTheDocument();
    expect(api.apiGet).toHaveBeenCalledWith("/me/tasks", { page: 2, pageSize: 6 });
    expect(screen.getByText("Halaman 2 dari 2")).toBeInTheDocument();
  });

  it("tanpa project menampilkan empty state dengan aksi buat project", async () => {
    respond({ summary: { ...summary, projectCount: 0, totalTasks: 0 } });
    show(<DashboardView />);

    expect(await screen.findByText("Belum ada project")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Buat project" })).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Ringkasan task" })).not.toBeInTheDocument();
  });
});
