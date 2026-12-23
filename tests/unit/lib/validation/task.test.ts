import { describe, expect, it } from "vitest";
import {
  createTaskSchema,
  parseTaskFilters,
  taskFilterSchema,
  updateTaskSchema,
} from "@/lib/validation/task";

describe("schema task", () => {
  it("judul wajib; field lain opsional dan bisa dikosongkan", () => {
    expect(createTaskSchema.safeParse({ title: "  " }).success).toBe(false);
    expect(createTaskSchema.parse({ title: " Rilis ", assigneeId: null, dueDate: null })).toEqual({
      title: "Rilis",
      assigneeId: null,
      dueDate: null,
    });
  });

  it.each([{ dueDate: "2026-02-30" }, { priority: "URGENT" }, { assigneeId: "bukan-uuid" }])(
    "menolak %j",
    (field) => {
      expect(createTaskSchema.safeParse({ title: "x", ...field }).success).toBe(false);
    },
  );

  it("ubah: hanya field yang dikirim, tanpa status, tidak boleh kosong", () => {
    expect(updateTaskSchema.parse({ title: "Baru" })).toEqual({ title: "Baru" });
    expect(updateTaskSchema.safeParse({ title: "Baru", status: "DONE" }).success).toBe(false);
    expect(updateTaskSchema.safeParse({}).success).toBe(false);
  });
});

describe("filter task", () => {
  it("API menolak nilai asing, URL halaman mengabaikannya", () => {
    expect(taskFilterSchema.safeParse({ status: "SELESAI" }).success).toBe(false);
    expect(
      parseTaskFilters(new URLSearchParams("q=%20&status=SELESAI&priority=HIGH&assigneeId=none")),
    ).toEqual({ q: undefined, status: undefined, priority: "HIGH", assigneeId: "none" });
  });
});
