// @vitest-environment node
// Test integrasi adapter kustom — DB Neon branch develop (D12), prefix `test_`.
import { afterAll, describe, expect, it } from "vitest";
import type { Adapter } from "next-auth/adapters";
import { appPrismaAdapter } from "@/server/auth-adapter";
import { deleteUsersByEmailPrefix, findRoleByName } from "@/server/repositories/user-repository";
import { authorizeCredentials, hashPassword } from "@/server/services/auth-service";
import {
  isRefreshTokenUsable,
  issueRefreshToken,
  rotateRefreshToken,
} from "@/server/services/refresh-token-service";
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

describe("linkAccount ke akun password", () => {
  const email = `test_adapter_${RUN}_pw@integration.test`;
  const link = (userId: string, provider: string, providerAccountId: string) =>
    adapter.linkAccount({ userId, type: "oauth", provider, providerAccountId, scope: "" });

  it("gagal → password dan sesi tetap; berhasil → keduanya hilang dan sesi baru aman", async () => {
    const role = await findRoleByName("Member");
    const user = await prisma.user.create({
      data: {
        email,
        username: `test_adapter_${RUN}_pw`,
        name: "Pendaftar Pertama",
        passwordHash: await hashPassword("Rahasia123"),
        roleId: role!.id,
      },
    });
    const old = await issueRefreshToken(user.id);
    const credentials = { email, password: "Rahasia123" };

    // Akun provider ini sudah milik user dari test di atas.
    await expect(link(user.id, "github", "gh-12345")).rejects.toMatchObject({ code: "P2002" });
    await expect(authorizeCredentials(credentials)).resolves.toMatchObject({ id: user.id });
    expect(await isRefreshTokenUsable(user.id, old.raw)).toBe(true);

    await link(user.id, "google", `gg-${RUN}`);
    await expect(authorizeCredentials(credentials)).rejects.toMatchObject({ status: 401 });

    const fresh = await issueRefreshToken(user.id);
    await expect(rotateRefreshToken(user.id, old.raw)).rejects.toMatchObject({ status: 401 });
    expect(await isRefreshTokenUsable(user.id, fresh.raw)).toBe(true);

    await link(user.id, "github", `gh-${RUN}-2`);
    expect(await isRefreshTokenUsable(user.id, fresh.raw)).toBe(true);
  });
});
