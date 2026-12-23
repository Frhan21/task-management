import { beforeEach, describe, expect, it, vi } from "vitest";
import { useEffect } from "react";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { api } = vi.hoisted(() => ({
  api: {
    apiGet: vi.fn(),
    apiPatch: vi.fn(),
    apiPost: vi.fn(),
    apiDelete: vi.fn(),
    apiUpload: vi.fn(),
  },
}));
vi.mock("@/lib/api/client", () => api);
vi.mock("next-auth/react", () => ({ signOut: vi.fn() }));
// Next menyinkronkan useSearchParams dengan History API; di sini ditiru lewat event.
vi.mock("next/navigation", async () => {
  const { useSyncExternalStore } = await import("react");
  return {
    useSearchParams: () => {
      const search = useSyncExternalStore(
        (notify) => {
          window.addEventListener("test:url", notify);
          return () => window.removeEventListener("test:url", notify);
        },
        () => window.location.search,
      );
      return new URLSearchParams(search);
    },
  };
});

import { ProjectTasks } from "@/components/features/tasks/project-tasks";
import { CurrentUserProvider } from "@/components/layout/current-user";
import { QueryProvider } from "@/components/layout/query-provider";
import { Toaster } from "@/components/ui/sonner";
import { ApiError } from "@/lib/api/errors";
import { DOCX_MIME } from "@/lib/validation/attachment";
import type { ProjectMemberDTO } from "@/server/dto/project-dto";
import type { TaskDTO, TaskWithAttachmentsDTO } from "@/server/dto/task-dto";

const at = "2026-01-01T00:00:00.000Z";
const BUDI = "22222222-2222-4222-8222-222222222222";
const members: ProjectMemberDTO[] = [
  {
    id: "m2",
    userId: BUDI,
    role: "MEMBER",
    joinedAt: at,
    user: { id: BUDI, name: "Budi", email: "budi@test.dev", username: "budi", avatarUrl: null },
  },
];
const task: TaskWithAttachmentsDTO = {
  id: "t1",
  projectId: "p1",
  title: "Tulis changelog",
  description: "Lengkap",
  status: "TODO",
  priority: "HIGH",
  dueDate: "2026-03-05T00:00:00.000Z",
  sortOrder: 0,
  createdBy: BUDI,
  assigneeId: BUDI,
  createdAt: at,
  updatedAt: at,
  attachments: [],
};

let client: QueryClient;
function CaptureClient() {
  const current = useQueryClient();
  useEffect(() => {
    client = current;
  }, [current]);
  return null;
}

function show(permissions = ["task:manage"]) {
  const user = {
    id: BUDI,
    email: "budi@test.dev",
    username: "budi",
    name: "Budi",
    avatarUrl: null,
    role: "Member",
    createdAt: at,
    permissions,
  };
  return render(
    <CurrentUserProvider value={user}>
      <QueryProvider>
        <CaptureClient />
        <ProjectTasks projectId="p1" members={members} />
        <Toaster />
      </QueryProvider>
    </CurrentUserProvider>,
  );
}
const lane = (name: string) => screen.getByRole("region", { name });

const replaceState = window.history.replaceState.bind(window.history);
window.history.replaceState = (...args) => {
  replaceState(...args);
  window.dispatchEvent(new Event("test:url"));
};

beforeEach(() => {
  vi.resetAllMocks();
  window.history.replaceState(null, "", "/projects/p1");
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

describe("ProjectTasks", () => {
  it("menampilkan kartu di lajur statusnya", async () => {
    api.apiGet.mockResolvedValue([{ ...task, status: "IN_REVIEW" }]);
    show();
    const review = within(await screen.findByRole("region", { name: "In Review" }));
    expect(review.getByText("Tulis changelog")).toBeInTheDocument();
    expect(review.getByText("5 Mar 2026")).toBeInTheDocument();
    expect(review.getByText("Penanggung jawab: Budi")).toBeInTheDocument();
    expect(lane("To Do")).toHaveTextContent("Belum ada task");
  });

  it("dari kosong: judul wajib, error field dari server, lalu task dibuat", async () => {
    api.apiGet.mockResolvedValueOnce([]).mockResolvedValue([task]);
    const message = "Penanggung jawab harus anggota project.";
    api.apiPost
      .mockRejectedValueOnce(
        new ApiError("VALIDATION_ERROR", 400, message, { assigneeId: message }),
      )
      .mockResolvedValue(task);
    show();
    expect(await screen.findByText("Belum ada task")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Buat task" }));
    const dialog = within(await screen.findByRole("dialog"));
    const submit = dialog.getByRole("button", { name: "Buat task" });
    await userEvent.click(submit);
    expect(await dialog.findByText("Judul wajib diisi")).toBeInTheDocument();
    expect(api.apiPost).not.toHaveBeenCalled();

    await userEvent.type(dialog.getByLabelText("Judul"), "Tulis changelog");
    await userEvent.selectOptions(dialog.getByLabelText("Penanggung jawab"), "Budi");
    await userEvent.click(submit);
    expect(await dialog.findByText(message)).toBeInTheDocument();
    await userEvent.selectOptions(dialog.getByLabelText("Penanggung jawab"), "Belum ada");
    await userEvent.click(submit);

    expect(await screen.findByRole("region", { name: "To Do" })).toHaveTextContent(
      "Tulis changelog",
    );
    expect(api.apiPost).toHaveBeenLastCalledWith("/projects/p1/tasks", {
      title: "Tulis changelog",
      description: null,
      assigneeId: null,
      priority: "MEDIUM",
      dueDate: null,
    });
  });

  it("klik kartu membuka detail; bisa mengosongkan field dan menghapus", async () => {
    api.apiGet.mockResolvedValue([task]);
    api.apiPatch.mockResolvedValue(task);
    api.apiDelete.mockResolvedValue({ id: "t1" });
    show();
    await userEvent.click(await screen.findByRole("button", { name: "Tulis changelog" }));
    let dialog = within(await screen.findByRole("dialog", { name: "Detail task" }));
    expect(dialog.getByLabelText("Tenggat")).toHaveValue("2026-03-05");
    expect(dialog.getByLabelText("Penanggung jawab")).toHaveValue(BUDI);
    await userEvent.clear(dialog.getByLabelText("Tenggat"));
    await userEvent.click(dialog.getByRole("button", { name: "Simpan" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(api.apiPatch).toHaveBeenCalledWith("/tasks/t1", {
      title: "Tulis changelog",
      description: "Lengkap",
      assigneeId: BUDI,
      priority: "HIGH",
      dueDate: null,
    });

    await userEvent.click(screen.getByRole("button", { name: "Tulis changelog" }));
    dialog = within(await screen.findByRole("dialog", { name: "Detail task" }));
    await userEvent.click(dialog.getByRole("button", { name: "Hapus task" }));
    dialog = within(await screen.findByRole("dialog", { name: "Hapus Tulis changelog?" }));
    await userEvent.click(dialog.getByRole("button", { name: "Hapus task" }));
    await waitFor(() => expect(api.apiDelete).toHaveBeenCalledWith("/tasks/t1"));
  });

  it("lampiran: file salah ditolak tanpa request, unggah tampil, hapus sesuai izin", async () => {
    const file = {
      id: "a1",
      originalName: "laporan.pdf",
      mimeType: "application/pdf",
      sizeBytes: 1536 * 1024,
      createdAt: at,
      canDelete: true,
    };
    const locked = { ...file, id: "a2", originalName: "milik-orang.png", canDelete: false };
    api.apiGet.mockResolvedValue([task]);
    api.apiUpload.mockResolvedValue(file);
    api.apiDelete.mockResolvedValue({ id: "a1" });
    show();
    await userEvent.click(await screen.findByRole("button", { name: "Tulis changelog" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Detail task" }));
    const input = dialog.getByLabelText("Pilih file lampiran");

    const user = userEvent.setup({ applyAccept: false });
    await user.upload(input, new File(["x"], "virus.exe"));
    expect(await screen.findByText("virus.exe gagal diunggah.")).toBeInTheDocument();
    expect(api.apiUpload).not.toHaveBeenCalled();

    api.apiGet.mockResolvedValue([{ ...task, attachments: [file, locked] }]);
    const pdf = new File(["x"], "laporan.pdf");
    await user.upload(input, pdf);
    expect(api.apiUpload).toHaveBeenCalledWith("/tasks/t1/attachments", pdf);
    expect(await dialog.findByRole("button", { name: "laporan.pdf" })).toBeInTheDocument();
    expect(dialog.getByRole("heading", { name: "Lampiran (2)" })).toBeInTheDocument();
    expect(dialog.getAllByText("1,5 MB")).toHaveLength(2);
    expect(
      dialog.queryByRole("button", { name: /Hapus lampiran milik-orang/ }),
    ).not.toBeInTheDocument();

    api.apiGet.mockResolvedValue([{ ...task, attachments: [locked] }]);
    await user.click(dialog.getByRole("button", { name: "Hapus lampiran laporan.pdf" }));
    const confirm = within(await screen.findByRole("dialog", { name: "Hapus laporan.pdf?" }));
    await user.click(confirm.getByRole("button", { name: "Hapus lampiran" }));
    expect(api.apiDelete).toHaveBeenCalledWith("/attachments/a1");
    await waitFor(() => expect(dialog.queryByText("laporan.pdf")).not.toBeInTheDocument());
  });

  it("lampiran: PDF dan gambar tampil di modal tanpa menghapus isian form, DOCX diunduh", async () => {
    const file = (id: string, originalName: string, mimeType: string) => ({
      id,
      originalName,
      mimeType,
      sizeBytes: 1024,
      createdAt: at,
      canDelete: false,
    });
    const attachments = [
      file("a1", "laporan.pdf", "application/pdf"),
      file("a2", "layar.png", "image/png"),
      file("a3", "surat.docx", DOCX_MIME),
    ];
    api.apiGet.mockResolvedValue([{ ...task, attachments }]);
    show();
    await userEvent.click(await screen.findByRole("button", { name: "Tulis changelog" }));
    const detail = within(await screen.findByRole("dialog", { name: "Detail task" }));
    await userEvent.type(detail.getByLabelText("Judul"), " baru");
    expect(detail.getByRole("link", { name: "surat.docx (unduh)" })).toHaveAttribute("download");

    const open = async (name: string) => {
      await userEvent.click(detail.getByRole("button", { name }));
      return within(await screen.findByRole("dialog", { name }));
    };
    let preview = await open("laporan.pdf");
    expect(preview.getByTitle("laporan.pdf")).toHaveAttribute("src", "/api/v1/attachments/a1");
    expect(preview.getByText("Memuat file…")).toBeInTheDocument();
    fireEvent.load(preview.getByTitle("laporan.pdf"));
    expect(preview.queryByText("Memuat file…")).not.toBeInTheDocument();
    await userEvent.click(preview.getByRole("button", { name: "Tutup" }));
    expect(await screen.findByRole("dialog", { name: "Detail task" })).toBeInTheDocument();
    expect(detail.getByLabelText("Judul")).toHaveValue("Tulis changelog baru");

    preview = await open("layar.png");
    const image = preview.getByRole("img", { name: "layar.png" });
    expect(image).toHaveAttribute("src", "/api/v1/attachments/a2");
    fireEvent.error(image);
    expect(preview.getByRole("alert")).toHaveTextContent("Gambar gagal dimuat.");
    await userEvent.keyboard("{Escape}");

    vi.stubGlobal("navigator", Object.create(navigator, { pdfViewerEnabled: { value: false } }));
    preview = await open("laporan.pdf");
    vi.unstubAllGlobals();
    expect(preview.queryByTitle("laporan.pdf")).not.toBeInTheDocument();
    expect(preview.getByText(/tidak bisa menampilkan PDF/)).toBeInTheDocument();
    expect(preview.getByRole("link", { name: "Buka di tab baru" })).toHaveAttribute(
      "href",
      "/api/v1/attachments/a1",
    );
  });

  it("tombol maju: langsung pindah, fokus ikut, dan diumumkan", async () => {
    api.apiGet.mockResolvedValue([task]);
    let finish = (value: TaskDTO): void => void value;
    api.apiPatch.mockReturnValue(new Promise<TaskDTO>((resolve) => (finish = resolve)));
    show();
    const next = await screen.findByRole("button", {
      name: "Pindahkan Tulis changelog ke In Progress",
    });
    act(() => next.focus());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(lane("In Progress")).toHaveTextContent("Tulis changelog"));
    expect(screen.getByRole("button", { name: "Tulis changelog" })).toHaveFocus();
    expect(screen.getByText("Tulis changelog dipindahkan ke In Progress.")).toBeInTheDocument();
    expect(api.apiPatch).toHaveBeenCalledWith("/tasks/t1/status", {
      from: "TODO",
      status: "IN_PROGRESS",
    });
    api.apiGet.mockResolvedValue([{ ...task, status: "IN_PROGRESS" }]);
    await act(async () => finish(task));
    await waitFor(() => expect(api.apiGet).toHaveBeenCalledTimes(2));
  });

  it("ditolak server → kartu kembali dan alasannya tampil", async () => {
    api.apiGet.mockResolvedValue([task]);
    api.apiPatch.mockRejectedValue(
      new ApiError("CONFLICT", 409, "Status task sudah diubah orang lain."),
    );
    show();
    await userEvent.click(
      await screen.findByRole("button", { name: "Pindahkan Tulis changelog ke In Progress" }),
    );
    expect(await screen.findByText("Status task sudah diubah orang lain.")).toBeInTheDocument();
    expect(lane("To Do")).toHaveTextContent("Tulis changelog");
    expect(api.apiGet).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["Member", ["task:manage"], true],
    ["Admin", ["task:manage", "project:manage"], false],
  ])("menu %s: To Do ke Done", async (_role, permissions, disabled) => {
    api.apiGet.mockResolvedValue([task]);
    show(permissions);
    await userEvent.click(await screen.findByRole("button", { name: "Pindahkan Tulis changelog" }));
    const done = await screen.findByRole("menuitem", { name: "Ke Done" });
    expect(done.hasAttribute("data-disabled")).toBe(disabled);
  });

  it("filter masuk ke URL dan API; tanpa hasil bisa direset", async () => {
    api.apiGet.mockImplementation((_url: string, filters: object) =>
      Promise.resolve(Object.values(filters).some(Boolean) ? [] : [task]),
    );
    show();
    await userEvent.type(await screen.findByLabelText("Cari task"), "rilis");
    await userEvent.selectOptions(screen.getByLabelText("Prioritas"), "LOW");
    expect(await screen.findByText("Tidak ada task yang cocok")).toBeInTheDocument();
    await waitFor(() => expect(window.location.search).toBe("?priority=LOW&q=rilis"));
    await waitFor(() =>
      expect(api.apiGet).toHaveBeenLastCalledWith(
        "/projects/p1/tasks",
        expect.objectContaining({ q: "rilis", priority: "LOW" }),
      ),
    );

    let finish = (value: TaskDTO[]): void => void value;
    api.apiGet.mockReturnValue(new Promise<TaskDTO[]>((resolve) => (finish = resolve)));
    // Cache tanpa filter dibuang supaya reset benar-benar menunggu server.
    client.removeQueries({ queryKey: ["projects", "tasks", "p1"], type: "inactive" });
    await userEvent.click(screen.getByRole("button", { name: "Reset filter" }));
    expect(screen.queryByText("Belum ada task")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Cari task")).toHaveFocus();
    await act(async () => finish([task]));
    expect(await screen.findByText("Tulis changelog")).toBeInTheDocument();
    expect(window.location.search).toBe("");
    expect(screen.getByLabelText("Cari task")).toHaveValue("");
  });

  it("filter dari tautan dipakai; status hanya menampilkan lajurnya", async () => {
    window.history.replaceState(null, "", "/projects/p1?status=TODO&priority=ngawur");
    api.apiGet.mockResolvedValue([task]);
    show();
    expect(await screen.findByText("Tulis changelog")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Done" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Status")).toHaveValue("TODO");
    expect(api.apiGet.mock.calls[0]?.[1]).toMatchObject({ status: "TODO", priority: undefined });
  });
});
