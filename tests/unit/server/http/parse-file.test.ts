// @vitest-environment node
import { expect, it } from "vitest";
import { MAX_ATTACHMENT_BYTES } from "@/lib/validation/attachment";
import { parseFile } from "@/server/http/parse-file";

const post = (body: BodyInit, headers?: HeadersInit) =>
  new Request("http://test.local", { method: "POST", body, headers });

it("membaca field file dan menolak body yang salah", async () => {
  const form = new FormData();
  form.append("file", new File(["isi"], "a.pdf"));
  expect((await parseFile(post(form))).name).toBe("a.pdf");

  await expect(parseFile(post("{}"))).rejects.toMatchObject({ status: 400 });
  const text = new FormData();
  text.append("file", "bukan file");
  await expect(parseFile(post(text))).rejects.toMatchObject({
    status: 400,
    fields: { file: "File wajib dipilih." },
  });
});

it("Content-Length terlalu besar ditolak tanpa membaca body", async () => {
  const request = post("x", { "content-length": String(MAX_ATTACHMENT_BYTES * 2) });
  await expect(parseFile(request)).rejects.toMatchObject({ status: 413 });
  expect(request.bodyUsed).toBe(false);
});
