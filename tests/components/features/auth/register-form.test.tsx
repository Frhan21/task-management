import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RegisterForm } from "@/components/features/auth/register-form";
import { ApiError } from "@/lib/api/errors";

const apiPost = vi.fn();
const signIn = vi.fn();
const push = vi.fn();

vi.mock("@/lib/api/client", () => ({ apiPost: (...args: unknown[]) => apiPost(...args) }));
vi.mock("next-auth/react", () => ({ signIn: (...args: unknown[]) => signIn(...args) }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
}));

beforeEach(() => {
  apiPost.mockReset();
  signIn.mockReset();
  push.mockReset();
});

const fillValidForm = async () => {
  await userEvent.type(screen.getByLabelText("Nama"), "Budi Santoso");
  await userEvent.type(screen.getByLabelText("Username"), "budi_s");
  await userEvent.type(screen.getByLabelText("Email"), "budi@example.com");
  await userEvent.type(screen.getByLabelText("Password"), "rahasia123");
  await userEvent.type(screen.getByLabelText("Konfirmasi password"), "rahasia123");
};

describe("RegisterForm", () => {
  it("menolak konfirmasi password yang berbeda sebelum memanggil API", async () => {
    render(<RegisterForm callbackUrl="/dashboard" onSwitch={() => {}} />);
    await userEvent.type(screen.getByLabelText("Nama"), "Budi Santoso");
    await userEvent.type(screen.getByLabelText("Username"), "budi_s");
    await userEvent.type(screen.getByLabelText("Email"), "budi@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "rahasia123");
    await userEvent.type(screen.getByLabelText("Konfirmasi password"), "beda12345");
    await userEvent.click(screen.getByRole("button", { name: "Buat akun" }));

    expect(await screen.findByText("Konfirmasi password tidak sama")).toBeInTheDocument();
    expect(apiPost).not.toHaveBeenCalled();
  });

  it("menampilkan error per field dari API (409 konflik)", async () => {
    apiPost.mockRejectedValue(
      new ApiError("CONFLICT", 409, "Email sudah terdaftar.", { email: "Email sudah terdaftar." }),
    );
    render(<RegisterForm callbackUrl="/dashboard" onSwitch={() => {}} />);
    await fillValidForm();
    await userEvent.click(screen.getByRole("button", { name: "Buat akun" }));

    expect(await screen.findByText("Email sudah terdaftar.")).toBeInTheDocument();
    // Pesan tidak diulang di alert umum saat sudah terpetakan ke field.
    expect(screen.getAllByText("Email sudah terdaftar.")).toHaveLength(1);
    expect(signIn).not.toHaveBeenCalled();
  });

  it("mendaftarkan lalu masuk otomatis dan redirect ke callbackUrl", async () => {
    apiPost.mockResolvedValue({ id: "u1" });
    signIn.mockResolvedValue({ ok: true });
    render(<RegisterForm callbackUrl="/dashboard" onSwitch={() => {}} />);
    await fillValidForm();
    await userEvent.click(screen.getByRole("button", { name: "Buat akun" }));

    await waitFor(() =>
      expect(apiPost).toHaveBeenCalledWith("/auth/register", {
        name: "Budi Santoso",
        username: "budi_s",
        email: "budi@example.com",
        password: "rahasia123",
        confirmPassword: "rahasia123",
      }),
    );
    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
  });
});
