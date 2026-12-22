import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { OAuthButtons } from "@/components/features/auth/oauth-buttons";

describe("OAuthButtons", () => {
  it("menampilkan Google dan GitHub, keduanya disabled dengan label Segera hadir", () => {
    render(<OAuthButtons />);
    const google = screen.getByRole("button", { name: /google/i });
    const github = screen.getByRole("button", { name: /github/i });
    expect(google).toBeDisabled();
    expect(github).toBeDisabled();
    expect(screen.getByText("Segera hadir")).toBeInTheDocument();
  });
});
