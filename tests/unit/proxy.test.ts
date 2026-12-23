// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { decode, encode } from "@auth/core/jwt";
import { NextRequest, type NextFetchEvent } from "next/server";

// Auth.js membaca env saat modul diimpor, jadi harus diset sebelum impor.
const secret = vi.hoisted(() => {
  const value = "rahasia-khusus-test-minimal-32-karakter";
  process.env.AUTH_SECRET = value;
  process.env.AUTH_URL = "http://localhost:3000";
  return value;
});

vi.mock("@/server/repositories/user-repository", () => ({ findUserById: vi.fn() }));
vi.mock("@/server/services/auth-service", () => ({ authorizeCredentials: vi.fn() }));
vi.mock("@/server/services/refresh-token-service", () => ({
  isRefreshTokenUsable: vi.fn(),
  issueRefreshToken: vi.fn(),
  revokeRefreshToken: vi.fn(),
  rotateRefreshToken: vi.fn(),
}));

import { proxy } from "@/proxy";
import { createAuthConfig } from "@/server/auth.config";
import { UnauthorizedError } from "@/server/errors";
import { isRefreshTokenUsable, rotateRefreshToken } from "@/server/services/refresh-token-service";

const COOKIE = "authjs.session-token";
const past = () => Math.floor(Date.now() / 1000) - 60;
const future = () => Math.floor(Date.now() / 1000) + 600;

async function send(path: string, claims?: Record<string, unknown>) {
  const headers = new Headers();
  if (claims) {
    const token = await encode({ token: claims, secret, salt: COOKIE });
    headers.set("cookie", `${COOKIE}=${token}`);
  }
  return proxy(new NextRequest(`http://localhost:3000${path}`, { headers }), {} as NextFetchEvent);
}

async function sentToken(response: Response) {
  const value = response.headers
    .getSetCookie()
    .find((cookie) => cookie.startsWith(`${COOKIE}=`))
    ?.split(";")[0]
    ?.slice(COOKIE.length + 1);
  return value ? decode({ token: value, secret, salt: COOKIE }) : null;
}

beforeEach(() => vi.clearAllMocks());

describe("proxy: rotasi sesi", () => {
  it("panggilan API merotasi token dan mengirim cookie baru", async () => {
    vi.mocked(rotateRefreshToken).mockResolvedValue({
      raw: "baru",
      sessionExpiresAt: new Date(Date.now() + 900_000),
    });
    const response = await send("/api/v1/projects", { id: "u1", rfg: "lama", rfe: past() });
    expect(rotateRefreshToken).toHaveBeenCalledWith("u1", "lama");
    expect((await sentToken(response))?.rfg).toBe("baru");
  });

  it("request yang kalah race tidak menimpa cookie", async () => {
    vi.mocked(rotateRefreshToken).mockResolvedValue(null);
    const response = await send("/api/v1/projects", { id: "u1", rfg: "lama", rfe: past() });
    expect(response.headers.getSetCookie()).toEqual([]);
  });

  it("sesi yang masih segar tidak menulis cookie, termasuk setelah rotasi sebelumnya", async () => {
    const response = await send("/dashboard", {
      id: "u1",
      rfg: "aktif",
      rfe: future(),
      rotated: true,
    });
    expect(rotateRefreshToken).not.toHaveBeenCalled();
    expect(response.headers.getSetCookie()).toEqual([]);
    expect(response.headers.has("x-session-unchanged")).toBe(false);
  });

  it("gangguan DB tidak mengakhiri sesi; replay mengakhirinya", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(rotateRefreshToken).mockRejectedValueOnce(new Error("db down"));
    const flaky = await send("/dashboard", { id: "u1", rfg: "a", rfe: past() });
    expect(flaky.headers.get("location")).toBeNull();
    expect(flaky.headers.getSetCookie()).toEqual([]);

    vi.mocked(rotateRefreshToken).mockRejectedValueOnce(new UnauthorizedError());
    const replay = await send("/dashboard", { id: "u1", rfg: "a", rfe: past() });
    expect(replay.headers.get("location")).toContain("/login?callbackUrl=%2Fdashboard");
    expect((await sentToken(replay))?.err).toBe("SessionExpired");
  });

  it("sesi mati tidak mencoba rotasi lagi", async () => {
    await send("/api/v1/me", { id: "u1", rfg: "a", rfe: past(), err: "SessionExpired" });
    expect(rotateRefreshToken).not.toHaveBeenCalled();
  });
});

describe("proxy: proteksi halaman", () => {
  it("halaman tanpa sesi → /login; API tidak di-redirect", async () => {
    expect((await send("/projects/abc")).headers.get("location")).toContain("/login");
    expect((await send("/api/v1/projects")).headers.get("location")).toBeNull();
  });
});

describe("mode verify (route handler & Server Component)", () => {
  const jwt = createAuthConfig("verify").callbacks.jwt;

  it("memeriksa token tanpa merotasi", async () => {
    vi.mocked(isRefreshTokenUsable).mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    const claims = { id: "u1", rfg: "a", rfe: past() };
    expect((await jwt({ token: { ...claims } } as never)).err).toBeUndefined();
    expect((await jwt({ token: { ...claims } } as never)).err).toBe("SessionExpired");
    expect(rotateRefreshToken).not.toHaveBeenCalled();
  });

  it("gangguan DB tidak dianggap sesi berakhir", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(isRefreshTokenUsable).mockRejectedValueOnce(new Error("db down"));
    const token = await jwt({ token: { id: "u1", rfg: "a", rfe: past() } } as never);
    expect(token.err).toBeUndefined();
  });
});
