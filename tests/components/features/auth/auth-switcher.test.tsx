import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthSwitcher } from "@/components/features/auth/auth-switcher";

// Form memakai useRouter untuk redirect; tidak dipanggil di jalur switch.
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}));

describe("AuthSwitcher", () => {
  it("berpindah ke register: URL via history API lalu panel register tampil", async () => {
    const replaceState = vi.spyOn(window.history, "replaceState");
    render(<AuthSwitcher initialMode="login" />);
    await userEvent.click(screen.getByRole("button", { name: "Daftar di sini" }));

    expect(replaceState).toHaveBeenCalledWith(null, "", "/register");
    const heading = await screen.findByRole("heading", { name: "Buat akun" });
    expect(heading).toBeInTheDocument();
    replaceState.mockRestore();
  });

  it("kembali ke login dari register", async () => {
    const replaceState = vi.spyOn(window.history, "replaceState");
    render(<AuthSwitcher initialMode="register" />);
    await userEvent.click(screen.getByRole("button", { name: "Masuk di sini" }));

    expect(replaceState).toHaveBeenCalledWith(null, "", "/login");
    const heading = await screen.findByRole("heading", { name: "Masuk" });
    expect(heading).toBeInTheDocument();
    replaceState.mockRestore();
  });

  it("remount dengan mode awal berbeda menampilkan panel itu (URL langsung/bookmark)", () => {
    const { unmount } = render(<AuthSwitcher initialMode="login" />);
    expect(screen.getByRole("heading", { name: "Masuk" })).toBeInTheDocument();
    unmount();
    render(<AuthSwitcher initialMode="register" />);
    expect(screen.getByRole("heading", { name: "Buat akun" })).toBeInTheDocument();
  });
});
