import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OAuthButtons } from "@/components/features/auth/oauth-buttons";

const signIn = vi.fn();
vi.mock("next-auth/react", () => ({ signIn: (...args: unknown[]) => signIn(...args) }));

beforeEach(() => signIn.mockReset());

describe("OAuthButtons", () => {
  it("menampilkan Google dan GitHub, aktif dan memanggil signIn dengan callbackUrl", async () => {
    render(<OAuthButtons callbackUrl="/projects/abc" />);
    expect(screen.getByRole("button", { name: "Lanjut dengan Google" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Lanjut dengan GitHub" })).toBeEnabled();

    await userEvent.click(screen.getByRole("button", { name: "Lanjut dengan Google" }));
    await userEvent.click(screen.getByRole("button", { name: "Lanjut dengan GitHub" }));
    expect(signIn).toHaveBeenNthCalledWith(1, "google", { callbackUrl: "/projects/abc" });
    expect(signIn).toHaveBeenNthCalledWith(2, "github", { callbackUrl: "/projects/abc" });
  });
});
