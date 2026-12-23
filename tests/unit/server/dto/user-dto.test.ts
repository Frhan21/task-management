import { describe, expect, it } from "vitest";
import { toUserDto } from "@/server/dto/user-dto";
import type { UserWithRole } from "@/server/repositories/user-repository";

describe("toUserDto", () => {
  it("tidak pernah membawa passwordHash", () => {
    const user = {
      id: "u1",
      roleId: "r1",
      email: "a@b.c",
      username: "a",
      passwordHash: "$2a$12$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      name: "A",
      avatarUrl: null,
      createdAt: new Date("2026-01-01T00:00:00Z"),
      updatedAt: new Date("2026-01-01T00:00:00Z"),
      role: {
        id: "r1",
        name: "Member",
        description: "",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      accounts: [],
      refreshTokens: [],
      ownedProjects: [],
      projectMembers: [],
      createdTasks: [],
      assignedTasks: [],
      attachments: [],
    } as unknown as UserWithRole;

    const dto = toUserDto(user);
    expect(dto).toEqual({
      id: "u1",
      email: "a@b.c",
      username: "a",
      name: "A",
      avatarUrl: null,
      role: "Member",
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    expect(JSON.stringify(dto)).not.toContain("passwordHash");
  });
});
