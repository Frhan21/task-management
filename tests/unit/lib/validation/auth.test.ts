import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "@/lib/validation/auth";

const validInput = {
  name: "Budi Santoso",
  username: "budi_s",
  email: "budi@example.com",
  password: "rahasia123",
  confirmPassword: "rahasia123",
};

describe("registerSchema", () => {
  it("menerima input valid", () => {
    expect(() => registerSchema.parse(validInput)).not.toThrow();
  });

  it("menolak confirmPassword berbeda di path confirmPassword", () => {
    const result = registerSchema.safeParse({ ...validInput, confirmPassword: "lain123" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain("confirmPassword");
    }
  });

  it("menolak password tanpa angka", () => {
    expect(
      registerSchema.safeParse({
        ...validInput,
        password: "rahasiaaaaa",
        confirmPassword: "rahasiaaaaa",
      }).success,
    ).toBe(false);
  });

  it("menolak username dengan karakter terlarang", () => {
    expect(registerSchema.safeParse({ ...validInput, username: "budi-s" }).success).toBe(false);
  });

  it("menolak email invalid", () => {
    expect(registerSchema.safeParse({ ...validInput, email: "budi@example" }).success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("menerima input valid", () => {
    expect(() => loginSchema.parse({ email: "budi@example.com", password: "x" })).not.toThrow();
  });

  it("menolak email invalid", () => {
    expect(loginSchema.safeParse({ email: "salah", password: "x" }).success).toBe(false);
  });
});
