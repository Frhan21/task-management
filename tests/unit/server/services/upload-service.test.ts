// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { deleteResources } = vi.hoisted(() => ({ deleteResources: vi.fn() }));
vi.mock("@/lib/cloudinary", () => ({ default: { api: { delete_resources: deleteResources } } }));

import { deleteAttachmentFiles } from "@/server/services/upload-service";

const log = vi.spyOn(console, "error");
beforeEach(() => {
  vi.useFakeTimers();
  deleteResources.mockReset();
  log.mockReset().mockImplementation(() => undefined);
});
afterEach(() => vi.useRealTimers());

it("menghapus per 100 file dengan tipe penyimpanan yang benar", async () => {
  deleteResources.mockResolvedValue({});
  await deleteAttachmentFiles([]);
  expect(deleteResources).not.toHaveBeenCalled();
  await deleteAttachmentFiles(Array.from({ length: 150 }, (_, i) => `f${i}`));
  expect(deleteResources.mock.calls.map(([ids]) => ids.length)).toEqual([100, 50]);
  expect(deleteResources.mock.calls[0]?.[1]).toEqual({
    resource_type: "raw",
    type: "authenticated",
  });
});

it("kegagalan dicatat tanpa kredensial dan tidak dilempar", async () => {
  deleteResources.mockRejectedValue({
    request_options: { auth: "kunci:RAHASIA" },
    error: { message: "Rate limited", http_code: 429 },
  });
  await deleteAttachmentFiles(["f1"]);
  expect(log).toHaveBeenCalledWith(expect.any(String), ["f1"], "Rate limited");
  expect(JSON.stringify(log.mock.calls)).not.toContain("RAHASIA");
});

it("Cloudinary yang macet tidak menahan request", async () => {
  deleteResources.mockReturnValue(new Promise(() => undefined));
  const done = deleteAttachmentFiles(["f1"]);
  await vi.advanceTimersByTimeAsync(5_000);
  await done;
  expect(log).toHaveBeenCalledOnce();
});
