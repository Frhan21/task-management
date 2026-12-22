import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BoardPreview } from "@/components/features/auth/board-preview";

describe("BoardPreview", () => {
  it("menyusun kartu dalam empat lajur dengan jumlah yang sesuai", () => {
    render(<BoardPreview />);

    const lanes = screen.getAllByRole("region");
    expect(lanes.map((lane) => lane.querySelector("h3")?.textContent)).toEqual([
      "To Do",
      "In Progress",
      "In Review",
      "Done",
    ]);

    for (const lane of lanes) {
      const cards = within(lane).getAllByRole("listitem");
      expect(
        within(lane).getByText(String(cards.length), { selector: "header span" }),
      ).toBeVisible();
    }

    expect(within(lanes[1]).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
