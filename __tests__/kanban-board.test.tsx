import { render, screen } from "@testing-library/react";

import { KanbanBoard } from "@/app/components/kanban-board";
import type { TaskDTO } from "@/lib/tasks";

const tasks: TaskDTO[] = [
  {
    id: "task-1",
    title: "Add test coverage",
    description: "Verify the board renders seeded tasks.",
    status: "todo",
    priority: "high",
    assignee: "Alex",
    dueDate: null,
    createdAt: "2026-07-10T00:00:00.000Z",
    updatedAt: "2026-07-10T00:00:00.000Z",
  },
];

describe("KanbanBoard", () => {
  it("renders the board and initial tasks", () => {
    render(<KanbanBoard initialTasks={tasks} />);

    expect(
      screen.getByRole("heading", { name: /kanban sprint board/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Add test coverage")).toBeInTheDocument();
    expect(screen.getByText("Alex")).toBeInTheDocument();
  });
});
