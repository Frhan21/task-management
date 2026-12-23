// @vitest-environment node
import { describe, expect, it } from "vitest";
import { settleRequests, trackRequest } from "@/lib/api/in-flight";

describe("settleRequests", () => {
  it("menunggu request berjalan, termasuk yang gagal, tetapi tidak selamanya", async () => {
    let fail = (error: Error): void => void error;
    const request = trackRequest(new Promise((_, reject) => (fail = reject)));
    request.catch(() => {});
    let settled = false;
    const waiting = settleRequests().then(() => (settled = true));
    await Promise.resolve();
    expect(settled).toBe(false);
    fail(new Error("gagal"));
    await waiting;
    expect(settled).toBe(true);

    void trackRequest(new Promise(() => {}));
    await expect(settleRequests(10)).resolves.toBeUndefined();
  });
});
