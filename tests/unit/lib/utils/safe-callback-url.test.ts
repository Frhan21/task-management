import { describe, expect, it } from "vitest";
import { safeCallbackUrl } from "@/lib/utils/safe-callback-url";

const ORIGIN = "https://app.test";

describe("safeCallbackUrl", () => {
  it.each([
    ["/projects/abc?x=1#anggota", "/projects/abc?x=1#anggota"],
    ["https://app.test/settings", "/settings"],
  ])("%s tetap dipakai", (raw, expected) => {
    expect(safeCallbackUrl(raw, ORIGIN)).toBe(expected);
  });

  it.each([
    null,
    "",
    "//situs-lain.test",
    "/\\situs-lain.test",
    "/\t/situs-lain.test",
    "/.//situs-lain.test",
    "https://situs-lain.test/dashboard",
    "https://app.test.situs-lain.test",
    "javascript:alert(1)",
    "http://[",
  ])("%j → /dashboard", (raw) => {
    expect(safeCallbackUrl(raw, ORIGIN)).toBe("/dashboard");
  });
});
