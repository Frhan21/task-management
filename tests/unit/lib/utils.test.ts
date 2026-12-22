import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

describe("cn", () => {
  it("menggabungkan class name", () => {
    expect(cn("px-2", "text-sm")).toBe("px-2 text-sm");
  });

  it("class konflik Tailwind ditimpa yang terakhir", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });
});
