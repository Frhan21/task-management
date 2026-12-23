import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginForm } from "@/components/features/auth/login-form";

const signIn = vi.fn();
const push = vi.fn();

vi.mock("next-auth/react", () => ({ signIn: (...args: unknown[]) => signIn(...args) }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
}));

beforeEach(() => {
  signIn.mockReset();
  push.mockReset();
});

describe("LoginForm", () => {
  it("menampilkan pesan validasi per field untuk email tidak valid", async () => {
    render(<LoginForm callbackUrl="/dashboard" onSwitch={() => {}} />);
    await userEvent.type(screen.getByLabelText("Email"), "bukan-email");
    await userEvent.click(screen.getByRole("button", { name: "Masuk" }));

    expect(await screen.findByText("Format email tidak valid")).toBeInTheDocument();
    expect(signIn).not.toHaveBeenCalled();
  });

  it("memanggil signIn credentials dan redirect ke callbackUrl saat valid", async () => {
    signIn.mockResolvedValue({ ok: true });
    render(<LoginForm callbackUrl="/projects/abc" onSwitch={() => {}} />);
    await userEvent.type(screen.getByLabelText("Email"), "budi@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "rahasia123");
    await userEvent.click(screen.getByRole("button", { name: "Masuk" }));

    await waitFor(() =>
      expect(signIn).toHaveBeenCalledWith("credentials", {
        email: "budi@example.com",
        password: "rahasia123",
        redirect: false,
      }),
    );
    await waitFor(() => expect(push).toHaveBeenCalledWith("/projects/abc"));
  });

  it("petunjuk akun yang sudah ditautkan selalu tampil", () => {
    render(<LoginForm callbackUrl="/dashboard" onSwitch={() => {}} />);
    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription(/Google atau GitHub/);
  });

  it("menampilkan pesan generik saat kredensial ditolak", async () => {
    signIn.mockResolvedValue({ error: "CredentialsSignin" });
    render(<LoginForm callbackUrl="/dashboard" onSwitch={() => {}} />);
    await userEvent.type(screen.getByLabelText("Email"), "budi@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "salah12345");
    await userEvent.click(screen.getByRole("button", { name: "Masuk" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Email atau password salah.");
    expect(push).not.toHaveBeenCalled();
  });

  it("memetakan error OAuth dari query ke pesan banner", () => {
    render(
      <LoginForm callbackUrl="/dashboard" oauthError="OAuthAccountNotLinked" onSwitch={() => {}} />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Email ini sudah terdaftar dengan metode lain.",
    );
  });
});
