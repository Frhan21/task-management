// @vitest-environment node
// Test integrasi — DB Neon branch develop (D12). Data test prefix `test_`,
// dibersihkan di afterAll agar seed demo aman.
import { afterAll, describe, expect, it } from "vitest";
import { deleteUsersByEmailPrefix } from "@/server/repositories/user-repository";
import { createOAuthUser } from "@/server/services/oauth-service";
import { AppError } from "@/server/errors";

const RUN = Date.now().toString(36);
const EMAIL_PREFIX = "test_oauth_";

afterAll(async () => {
  await deleteUsersByEmailPrefix(EMAIL_PREFIX);
});

describe("createOAuthUser", () => {
  it("email baru → user dibuat: role Member, tanpa passwordHash, avatar tersimpan", async () => {
    const user = await createOAuthUser({
      name: "Budi Santoso",
      email: `test_oauth_${RUN}@integration.test`,
      image: "https://avatar.example/budi.png",
    });
    expect(user.email).toBe(`test_oauth_${RUN}@integration.test`);
    expect(user.role.name).toBe("Member");
    expect(user.passwordHash).toBeNull();
    expect(user.avatarUrl).toBe("https://avatar.example/budi.png");
    expect(user.username).toMatch(/^[a-z0-9_]{3,30}$/);
  });

  it("nama dengan simbol disanitasi menjadi username valid", async () => {
    const user = await createOAuthUser({
      name: "Budi!! Santoso@@",
      email: `test_oauth_san_${RUN}@integration.test`,
    });
    // "budi_santoso" bisa sudah dipakai user lain → suffix acak sah.
    expect(user.username).toMatch(/^budi_santoso(_[0-9a-f]{4})?$/);
  });

  it("nama terlalu pendek → fallback user_<hex>", async () => {
    const user = await createOAuthUser({
      name: "ab",
      email: `test_oauth_short_${RUN}@integration.test`,
    });
    expect(user.username).toMatch(/^user_[0-9a-f]{4}$/);
  });

  it("tabrakan username → suffix acak, tetap unik", async () => {
    const first = await createOAuthUser({
      name: "Nama Tabrakan",
      email: `test_oauth_c1_${RUN}@integration.test`,
    });
    const second = await createOAuthUser({
      name: "Nama Tabrakan",
      email: `test_oauth_c2_${RUN}@integration.test`,
    });
    expect(second.username).not.toBe(first.username);
    expect(second.username.startsWith(first.username)).toBe(true);
  });

  it("email duplikat → CONFLICT 409 dengan field email", async () => {
    const email = `test_oauth_dup_${RUN}@integration.test`;
    await createOAuthUser({ name: "Pertama", email });
    const error = await createOAuthUser({ name: "Kedua", email }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AppError);
    const appError = error as AppError;
    expect(appError.status).toBe(409);
    expect(appError.fields?.email).toBeTruthy();
  });

  it("tanpa email → UNAUTHORIZED", async () => {
    const error = await createOAuthUser({ name: "Tanpa Email", email: null }).catch(
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).status).toBe(401);
  });
});
