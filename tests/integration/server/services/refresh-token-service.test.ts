// @vitest-environment node
// Test integrasi — DB Neon branch develop (D12). Data test prefix `test_`,
// dibersihkan di afterAll agar seed demo aman.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/server/db";
import { deleteUsersByEmailPrefix, findRoleByName } from "@/server/repositories/user-repository";
import {
  hashToken,
  isRefreshTokenUsable,
  issueRefreshToken,
  revokeRefreshToken,
  rotateRefreshToken,
} from "@/server/services/refresh-token-service";
import { AppError } from "@/server/errors";

const RUN = Date.now().toString(36);
const EMAIL_PREFIX = "test_rtk_";
const EMAIL = `test_rtk_${RUN}@integration.test`;
const USERNAME = `test_rtk_${RUN}`;
let userId = "";

beforeAll(async () => {
  const role = await findRoleByName("Member");
  if (!role) throw new Error("Role Member belum di-seed.");
  const user = await prisma.user.create({
    data: { email: EMAIL, username: USERNAME, name: "Test RT", roleId: role.id },
  });
  userId = user.id;
});

afterAll(async () => {
  await deleteUsersByEmailPrefix(EMAIL_PREFIX);
});

describe("issueRefreshToken", () => {
  it("menyimpan hash SHA-256, bukan raw; sesi idle 15 menit", async () => {
    const issued = await issueRefreshToken(userId);
    expect(issued.raw).toMatch(/^[A-Za-z0-9_-]{20,}$/);

    const row = await prisma.refreshToken.findUniqueOrThrow({
      where: { tokenHash: hashToken(issued.raw) },
    });
    expect(row.tokenHash).not.toBe(issued.raw);
    expect(row.revokedAt).toBeNull();
    expect(row.userId).toBe(userId);

    const idleMs = issued.sessionExpiresAt.getTime() - Date.now();
    expect(idleMs).toBeGreaterThan(14 * 60 * 1000);
    expect(idleMs).toBeLessThanOrEqual(15 * 60 * 1000);
  });
});

describe("rotateRefreshToken", () => {
  it("rotasi valid: token lama revoked, token baru berbeda", async () => {
    const first = await issueRefreshToken(userId);
    const second = await rotateRefreshToken(userId, first.raw);
    expect(second).not.toBeNull();
    expect(second!.raw).not.toBe(first.raw);

    const oldRow = await prisma.refreshToken.findUniqueOrThrow({
      where: { tokenHash: hashToken(first.raw) },
    });
    expect(oldRow.revokedAt).not.toBeNull();

    const newRow = await prisma.refreshToken.findUniqueOrThrow({
      where: { tokenHash: hashToken(second!.raw) },
    });
    expect(newRow.revokedAt).toBeNull();
  });

  it("pakai-ulang token lama dalam grace → null, tanpa error", async () => {
    const first = await issueRefreshToken(userId);
    await rotateRefreshToken(userId, first.raw);
    expect(await rotateRefreshToken(userId, first.raw)).toBeNull();
  });

  it("replay token lama di luar grace → semua token user dicabut", async () => {
    const first = await issueRefreshToken(userId);
    const second = await rotateRefreshToken(userId, first.raw);
    // Backdate revokedAt agar di luar grace (30 detik).
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(first.raw) },
      data: { revokedAt: new Date(Date.now() - 60_000) },
    });
    const error = await rotateRefreshToken(userId, first.raw).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).status).toBe(401);

    const remaining = await prisma.refreshToken.findMany({
      where: { userId, revokedAt: null },
    });
    expect(remaining).toHaveLength(0);
    // Token kedua ikut tercabut.
    const secondRow = await prisma.refreshToken.findUniqueOrThrow({
      where: { tokenHash: hashToken(second!.raw) },
    });
    expect(secondRow.revokedAt).not.toBeNull();
  });

  it("token asing / userId salah / kedaluwarsa → 401", async () => {
    const foreign = await issueRefreshToken(userId);
    await expect(rotateRefreshToken(userId, "token-tidak-ada")).rejects.toMatchObject({
      status: 401,
    });
    await expect(rotateRefreshToken("user-lain", foreign.raw)).rejects.toMatchObject({
      status: 401,
    });

    const expired = await issueRefreshToken(userId);
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(expired.raw) },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    await expect(rotateRefreshToken(userId, expired.raw)).rejects.toMatchObject({ status: 401 });
  });
});

describe("isRefreshTokenUsable", () => {
  it("menerima token aktif dan token dalam grace; menolak selebihnya tanpa mencabut", async () => {
    const first = await issueRefreshToken(userId);
    expect(await isRefreshTokenUsable(userId, first.raw)).toBe(true);
    expect(await isRefreshTokenUsable("user-lain", first.raw)).toBe(false);
    expect(await isRefreshTokenUsable(userId, "token-tidak-ada")).toBe(false);

    const second = await rotateRefreshToken(userId, first.raw);
    expect(await isRefreshTokenUsable(userId, first.raw)).toBe(true);
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(first.raw) },
      data: { revokedAt: new Date(Date.now() - 60_000) },
    });
    expect(await isRefreshTokenUsable(userId, first.raw)).toBe(false);
    expect(await isRefreshTokenUsable(userId, second!.raw)).toBe(true);
  });
});

describe("revokeRefreshToken", () => {
  it("idempotent: revoked_at terisi, panggilan ulang tanpa error", async () => {
    const issued = await issueRefreshToken(userId);
    await revokeRefreshToken(issued.raw);
    await expect(revokeRefreshToken(issued.raw)).resolves.toBeUndefined();
    const row = await prisma.refreshToken.findUniqueOrThrow({
      where: { tokenHash: hashToken(issued.raw) },
    });
    expect(row.revokedAt).not.toBeNull();
  });
});
