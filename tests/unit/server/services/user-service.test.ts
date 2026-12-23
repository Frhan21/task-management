// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/server/repositories/user-repository", () => ({
  deleteUserAndReassign: vi.fn(),
  findRoleByName: vi.fn(),
  findUserById: vi.fn(),
  listUsers: vi.fn(),
  updateUserRole: vi.fn(),
}));
vi.mock("@/server/repositories/project-repository", () => ({ findProjectById: vi.fn() }));
vi.mock("@/server/repositories/project-member-repository", () => ({ findMembership: vi.fn() }));

import {
  deleteUserAndReassign,
  findUserById,
  listUsers as listUserRecords,
} from "@/server/repositories/user-repository";
import { deleteUser, listUsers, updateUserRole } from "@/server/services/user-service";
import type { Actor } from "@/server/session";

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_ID = "22222222-2222-4222-8222-222222222222";
const admin: Actor = { id: ADMIN_ID, role: "Admin", permissions: new Set(["user:manage"]) };
const member: Actor = { id: OTHER_ID, role: "Member", permissions: new Set(["project:create"]) };

beforeEach(() => vi.clearAllMocks());

describe("user service", () => {
  it("tanpa user:manage semua operasi → 403 tanpa menyentuh data", async () => {
    await expect(listUsers(member)).rejects.toMatchObject({ status: 403 });
    await expect(updateUserRole(member, ADMIN_ID, { role: "Member" })).rejects.toMatchObject({
      status: 403,
    });
    await expect(deleteUser(member, ADMIN_ID)).rejects.toMatchObject({ status: 403 });
    expect(listUserRecords).not.toHaveBeenCalled();
    expect(deleteUserAndReassign).not.toHaveBeenCalled();
  });

  it("Admin tidak bisa mengubah role atau menghapus dirinya sendiri", async () => {
    await expect(updateUserRole(admin, ADMIN_ID, { role: "Member" })).rejects.toMatchObject({
      status: 403,
    });
    await expect(deleteUser(admin, ADMIN_ID)).rejects.toMatchObject({ status: 403 });
    expect(deleteUserAndReassign).not.toHaveBeenCalled();
  });

  it("ID bukan UUID atau user tidak ada → 404", async () => {
    await expect(deleteUser(admin, "bukan-uuid")).rejects.toMatchObject({ status: 404 });
    expect(findUserById).not.toHaveBeenCalled();
    vi.mocked(findUserById).mockResolvedValue(null);
    await expect(deleteUser(admin, OTHER_ID)).rejects.toMatchObject({ status: 404 });
  });

  it("perubahan bersamaan diterjemahkan ke 409/404, bukan 500", async () => {
    vi.mocked(findUserById).mockResolvedValue({ id: OTHER_ID } as never);
    for (const [code, status] of [
      ["P2003", 409],
      ["P2025", 404],
    ] as const) {
      vi.mocked(deleteUserAndReassign).mockRejectedValueOnce(
        Object.assign(new Error(code), { code }),
      );
      await expect(deleteUser(admin, OTHER_ID)).rejects.toMatchObject({ status });
    }
  });
});
