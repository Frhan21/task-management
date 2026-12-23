import { describe, expect, it } from "vitest";
import { canMoveTask, TASK_STATUSES } from "@/lib/task-status";

const values = TASK_STATUSES.map(({ value }) => value);
const allowed = (from: (typeof values)[number], unrestricted: boolean) =>
  values.filter((to) => canMoveTask(from, to, unrestricted));

describe("canMoveTask", () => {
  it.each([
    ["TODO", ["IN_PROGRESS"]],
    ["IN_PROGRESS", ["TODO", "IN_REVIEW", "DONE"]],
    ["IN_REVIEW", ["TODO", "IN_PROGRESS", "DONE"]],
    ["DONE", ["TODO", "IN_PROGRESS", "IN_REVIEW"]],
  ] as const)("dari %s hanya ke %j", (from, targets) => {
    expect(allowed(from, false)).toEqual(targets);
  });

  it("Admin bebas, kecuali ke status yang sama", () => {
    expect(allowed("TODO", true)).toEqual(["IN_PROGRESS", "IN_REVIEW", "DONE"]);
  });
});
