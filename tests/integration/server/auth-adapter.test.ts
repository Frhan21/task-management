// @vitest-environment node
// Test integrasi adapter kustom — DB Neon branch develop (D12), prefix `test_`.
import { afterAll, describe, expect, it } from "vitest";
import type { Adapter } from "next-auth/adapters";
import { appPrismaAdapter } from "@/server/auth-adapter";
import { deleteUsersByEmailPrefix } from "@/server/repositories/user-repository";
import { prisma } from "@/server/db";

const RUN = Date.now().toString(36);
const EMAIL_PREFIX = "test_adapter_";
const EMAIL = `test_adapter_${RUN}@integration.test`;
const adapter = appPrismaAdapter() as Required<
  Pick<Adapter, "createUser" | "getUserByEmail" | "getUserByAccount" | "linkAccount">
>;

afterAll(async () => {
  await deleteUsersByEmailPrefix(EMAIL_PREFIX);
});

describe("appPrismaAdapter", () => {
  it("createUser: id provider dibuang, username & role dibuat oleh service", async () => {
    const created = await adapter.createUser({
      id: "gh-12345",
      name: "Budi Adapter",
      email: EMAIL,
      image: "https://avatar.example/budi.png",
      emailVerified: null,
    });
    expect(created.id).not.toBe("gh-12345"); // uuid DB, bukan id provider
    expect(created.email).toBe(EMAIL);
    expect(created.image).toBe("https://avatar.example/budi.png");

    const dbUser = await prisma.user.findUniqueOrThrow({
      where: { id: created.id },
      include: { role: true },
    });
    expect(dbUser.role.name).toBe("Member");
    expect(dbUser.passwordHash).toBeNull();
  });

  it("linkAccount: token provider tidak disimpan, scope & identitas tersimpan", async () => {
    const user = await adapter.getUserByEmail(EMAIL);
    expect(user).not.toBeNull();

    await adapter.linkAccount({
      userId: user!.id,
      type: "oauth",
      provider: "github",
      providerAccountId: "gh-12345",
      scope: "read:user user:email",
      access_token: "secret-access",
      refresh_token: "secret-refresh",
      id_token: "secret-id",
      expires_at: 9999999999,
      token_type: "bearer",
    });

    const account = await prisma.account.findUniqueOrThrow({
      where: {
        provider_providerAccountId: { provider: "github", providerAccountId: "gh-12345" },
      },
    });
    expect(account.userId).toBe(user!.id);
    expect(account.scope).toBe("read:user user:email");
    expect(account.type).toBe("oauth");
    expect(account.accessToken).toBeNull();
    expect(account.refreshToken).toBeNull();
    expect(account.idToken).toBeNull();
    expect(account.expiresAt).toBeNull();
  });

  it("getUserByAccount menemukan user via compound key (provider, providerAccountId)", async () => {
    const found = await adapter.getUserByAccount({
      provider: "github",
      providerAccountId: "gh-12345",
    });
    expect(found?.email).toBe(EMAIL);
    expect(
      await adapter.getUserByAccount({ provider: "google", providerAccountId: "x" }),
    ).toBeNull();
  });

  it("login ulang provider sama tidak menduplikasi — compound unique berlaku", async () => {
    const user = await adapter.getUserByEmail(EMAIL);
    await expect(
      adapter.linkAccount({
        userId: user!.id,
        type: "oauth",
        provider: "github",
        providerAccountId: "gh-12345",
        scope: "read:user user:email",
      }),
    ).rejects.toMatchObject({ code: "P2002" });
  });
});
