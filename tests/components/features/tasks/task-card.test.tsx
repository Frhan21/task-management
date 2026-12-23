import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TaskCard } from "@/components/features/tasks/task-card";

describe("TaskCard", () => {
  it("merender judul, due, assignee, dan badge prioritas", () => {
    render(
      <TaskCard
        title="Rancang layout board"
        due="Besok 16:00"
        assignee="AN"
        priority="HIGH"
        comments={8}
        attachments={1}
      />,
    );
    expect(screen.getByText("Rancang layout board")).toBeInTheDocument();
    expect(screen.getByText("Besok 16:00")).toBeInTheDocument();
    expect(screen.getByText("AN")).toBeInTheDocument();
    expect(screen.getByText("HIGH")).toBeInTheDocument();
    expect(screen.getByText("8")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
  });
});
