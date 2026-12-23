// @vitest-environment node
// Test integrasi — memakai DB Neon branch develop (keputusan D12). Semua data
// test memakai prefix `test_` dan dibersihkan di afterAll agar seed demo aman.
import { afterAll, describe, expect, it } from "vitest";
import { deleteUsersByEmailPrefix } from "@/server/repositories/user-repository";
import {
  authorizeCredentials,
  hashPassword,
  register,
  verifyPassword,
} from "@/server/services/auth-service";
import { AppError } from "@/server/errors";

const RUN = Date.now().toString(36);
// Prefix spesifik per suite — test berjalan paralel, cleanup jangan saling hapus.
const EMAIL_PREFIX = "test_auth_";
const email = `test_auth_${RUN}@integration.test`;
const username = `test_auth_${RUN}`;
const password = "passw0rd1";

afterAll(async () => {
  await deleteUsersByEmailPrefix(EMAIL_PREFIX);
});

describe("hashPassword / verifyPassword", () => {
  it("hash bcrypt cost >= 12 dan terverifikasi", async () => {
    const hash = await hashPassword(password);
    // bcrypt hash: $2(a|b)$<cost> — segment ke-3 adalah cost.
    const cost = Number(hash.split("$")[2]);
    expect(cost).toBeGreaterThanOrEqual(12);
    expect(await verifyPassword(password, hash)).toBe(true);
    expect(await verifyPassword("salah123", hash)).toBe(false);
  });
});

describe("register (integrasi DB)", () => {
  it("register sukses → user tersimpan, role Member, tanpa passwordHash di DTO", async () => {
    const dto = await register({
      name: "Test User",
      username,
      email,
      password,
      confirmPassword: password,
    });
    expect(dto.email).toBe(email);
    expect(dto.role).toBe("Member");
    expect(JSON.stringify(dto)).not.toContain("passwordHash");
  });

  it("email duplikat → CONFLICT 409 dengan field email", async () => {
    const error = await register({
      name: "Test Lain",
      username: `${username}_x`,
      email,
      password,
      confirmPassword: password,
    }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AppError);
    const appError = error as AppError;
    expect(appError.code).toBe("CONFLICT");
    expect(appError.status).toBe(409);
    expect(appError.fields?.email).toBeTruthy();
  });

  it("username duplikat → CONFLICT 409 dengan field username", async () => {
    const error = await register({
      name: "Test Lain",
      username,
      email: `test_${RUN}_x@integration.test`,
      password,
      confirmPassword: password,
    }).catch((e: unknown) => e);
    const appError = error as AppError;
    expect(appError.code).toBe("CONFLICT");
    expect(appError.fields?.username).toBeTruthy();
  });
});

describe("authorizeCredentials (integrasi DB)", () => {
  it("password salah → UNAUTHORIZED dengan pesan generik", async () => {
    const error = await authorizeCredentials({ email, password: "wrongpass1" }).catch(
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(AppError);
    const appError = error as AppError;
    expect(appError.code).toBe("UNAUTHORIZED");
    expect(appError.message).toBe("Email atau password salah.");
  });

  it("email tidak terdaftar → pesan sama (tidak membocorkan keberadaan email)", async () => {
    const error = await authorizeCredentials({
      email: `test_${RUN}_tidakada@integration.test`,
      password,
    }).catch((e: unknown) => e);
    expect((error as AppError).message).toBe("Email atau password salah.");
  });

  it("kredensial benar → data user", async () => {
    const result = await authorizeCredentials({ email, password });
    expect(result.id).toBeTruthy();
    expect(result.role).toBe("Member");
  });
});
