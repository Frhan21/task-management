// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/server/auth", () => ({ auth: vi.fn() }));
vi.mock("@/server/repositories/user-repository", () => ({ findUserWithPermissions: vi.fn() }));

import { auth } from "@/server/auth";
import { findUserWithPermissions } from "@/server/repositories/user-repository";
import { requireActor } from "@/server/session";

beforeEach(() => vi.clearAllMocks());

describe("requireActor", () => {
  it("tanpa sesi → 401 dan tidak query DB", async () => {
    vi.mocked(auth).mockResolvedValue(null as never);
    await expect(requireActor()).rejects.toMatchObject({ code: "UNAUTHORIZED", status: 401 });
    expect(findUserWithPermissions).not.toHaveBeenCalled();
  });

  it("sesi dengan error rotasi → 401", async () => {
    vi.mocked(auth).mockResolvedValue({
      user: { id: "u1", role: "Member" },
      err: "SessionExpired",
    } as never);
    await expect(requireActor()).rejects.toMatchObject({ status: 401 });
    expect(findUserWithPermissions).not.toHaveBeenCalled();
  });

  it("memakai role/permission DB, bukan role JWT yang basi", async () => {
    vi.mocked(auth).mockResolvedValue({ user: { id: "u1", role: "Admin" } } as never);
    vi.mocked(findUserWithPermissions).mockResolvedValue({
      id: "u1",
      role: {
        name: "Member",
        permissions: [{ permission: { name: "project:create" } }],
      },
    } as never);

    const actor = await requireActor();
    expect(actor.role).toBe("Member");
    expect(actor.permissions.has("project:create")).toBe(true);
    expect(actor.permissions.has("project:manage")).toBe(false);
  });
});
