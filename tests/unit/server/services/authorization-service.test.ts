// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/server/repositories/project-repository", () => ({ findProjectById: vi.fn() }));
vi.mock("@/server/repositories/project-member-repository", () => ({ findMembership: vi.fn() }));

import { findMembership } from "@/server/repositories/project-member-repository";
import { findProjectById } from "@/server/repositories/project-repository";
import { assertPermission, assertProjectAccess } from "@/server/services/authorization-service";
import type { Actor } from "@/server/session";

const actor: Actor = {
  id: "u1",
  role: "Member",
  permissions: new Set(["project:create"]),
};
const project = {
  id: "p1",
  ownerId: "owner",
  name: "Project",
  description: null,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  updatedAt: new Date("2026-01-01T00:00:00Z"),
};
const membership = {
  id: "pm1",
  projectId: "p1",
  userId: "u1",
  role: "MEMBER" as const,
  joinedAt: new Date("2026-01-01T00:00:00Z"),
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(findProjectById).mockResolvedValue(project);
  vi.mocked(findMembership).mockResolvedValue(membership);
});

describe("assertPermission", () => {
  it("menerima permission yang dimiliki dan menolak selainnya", () => {
    expect(() => assertPermission(actor, "project:create")).not.toThrow();
    expect(() => assertPermission(actor, "project:manage")).toThrowError(
      expect.objectContaining({ code: "FORBIDDEN", status: 403 }),
    );
  });
});

describe("assertProjectAccess", () => {
  it("project tidak ada → 404 tanpa query membership", async () => {
    vi.mocked(findProjectById).mockResolvedValue(null);
    await expect(assertProjectAccess(actor, "missing")).rejects.toMatchObject({
      code: "NOT_FOUND",
      status: 404,
    });
    expect(findMembership).not.toHaveBeenCalled();
  });

  it("Admin dengan project:manage bypass membership", async () => {
    const admin: Actor = { id: "admin", role: "Admin", permissions: new Set(["project:manage"]) };
    await expect(assertProjectAccess(admin, "p1", { ownerOrAdmin: true })).resolves.toEqual(
      project,
    );
    expect(findMembership).not.toHaveBeenCalled();
  });

  it("anggota boleh membaca, non-anggota → 403", async () => {
    await expect(assertProjectAccess(actor, "p1")).resolves.toEqual(project);
    vi.mocked(findMembership).mockResolvedValue(null);
    await expect(assertProjectAccess(actor, "p1")).rejects.toMatchObject({
      code: "FORBIDDEN",
      status: 403,
    });
  });

  it("operasi owner/admin menolak MEMBER dan menerima OWNER", async () => {
    await expect(assertProjectAccess(actor, "p1", { ownerOrAdmin: true })).rejects.toMatchObject({
      status: 403,
    });
    vi.mocked(findMembership).mockResolvedValue({ ...membership, role: "OWNER" });
    await expect(assertProjectAccess(actor, "p1", { ownerOrAdmin: true })).resolves.toEqual(
      project,
    );
  });
});
