// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createProjectSchema } from "@/lib/validation/project";
import { parseJson } from "@/server/http/parse-json";

function request(body: string) {
  return new Request("http://localhost/api/v1/projects", { method: "POST", body });
}

describe("parseJson", () => {
  it("JSON malformed → 400", async () => {
    await expect(parseJson(request("{"), createProjectSchema)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
      status: 400,
    });
  });

  it("schema invalid → 400 dengan pesan per field", async () => {
    await expect(parseJson(request('{"name":""}'), createProjectSchema)).rejects.toMatchObject({
      status: 400,
      fields: { name: "Nama project wajib diisi" },
    });
  });

  it("input valid diteruskan", async () => {
    await expect(parseJson(request('{"name":"Project"}'), createProjectSchema)).resolves.toEqual({
      name: "Project",
    });
  });
});
