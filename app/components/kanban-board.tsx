"use client";

import { FormEvent, useMemo, useState, useTransition } from "react";

import type { TaskDTO, TaskUpdateInput } from "@/lib/tasks";

type Status = TaskDTO["status"];
type Priority = TaskDTO["priority"];
type PriorityFilter = Priority | "all";
type StatusFilter = Status | "all";

const columns: Array<{
  id: Status;
  label: string;
  hint: string;
  accent: string;
}> = [
  {
    id: "todo",
    label: "To do",
    hint: "Ready to pull into the sprint.",
    accent: "border-t-sky-500",
  },
  {
    id: "in_progress",
    label: "In progress",
    hint: "Currently being built.",
    accent: "border-t-amber-500",
  },
  {
    id: "review",
    label: "Review",
    hint: "Needs a second pass.",
    accent: "border-t-violet-500",
  },
  {
    id: "done",
    label: "Done",
    hint: "Shipped and verified.",
    accent: "border-t-emerald-500",
  },
];

const priorities: Priority[] = ["low", "medium", "high"];

const priorityStyles: Record<Priority, string> = {
  low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  medium: "bg-amber-50 text-amber-700 ring-amber-200",
  high: "bg-rose-50 text-rose-700 ring-rose-200",
};

const emptyDraft = {
  title: "",
  description: "",
  assignee: "",
  status: "todo" as Status,
  priority: "medium" as Priority,
  dueDate: "",
};

export function KanbanBoard({ initialTasks }: { initialTasks: TaskDTO[] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [draft, setDraft] = useState(emptyDraft);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;
      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;
      const searchable = [
        task.title,
        task.description,
        task.assignee,
        task.status,
        task.priority,
      ]
        .join(" ")
        .toLowerCase();
      const matchesQuery =
        !normalizedQuery || searchable.includes(normalizedQuery);

      return matchesStatus && matchesPriority && matchesQuery;
    });
  }, [priorityFilter, query, statusFilter, tasks]);

  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    startTransition(async () => {
      try {
        const task = await requestTask("/api/tasks", {
          method: "POST",
          body: {
            ...draft,
            dueDate: draft.dueDate || null,
          },
        });
        setTasks((current) => [task, ...current]);
        setDraft(emptyDraft);
        setMessage("Task created.");
      } catch (error) {
        setMessage(getErrorMessage(error));
      }
    });
  }

  async function updateTask(id: string, input: TaskUpdateInput) {
    setMessage(null);

    try {
      const task = await requestTask(`/api/tasks/${id}`, {
        method: "PATCH",
        body: input,
      });
      setTasks((current) => current.map((item) => (item.id === id ? task : item)));
      setMessage("Task updated.");
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  async function deleteTask(id: string) {
    setMessage(null);

    try {
      const response = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to delete task.");
      }

      setTasks((current) => current.filter((task) => task.id !== id));
      setMessage("Task deleted.");
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-medium text-cyan-700">
                AI-assisted interview practice
              </p>
              <h1 className="mt-1 text-3xl font-semibold tracking-normal text-zinc-950">
                Kanban Sprint Board
              </h1>
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm text-zinc-600 sm:flex">
              <Metric label="Tasks" value={tasks.length} />
              <Metric
                label="High"
                value={tasks.filter((task) => task.priority === "high").length}
              />
              <Metric
                label="Done"
                value={tasks.filter((task) => task.status === "done").length}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
        <section className="grid gap-4 border-b border-zinc-200 pb-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(360px,0.8fr)]">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 sm:col-span-3">
              Search
              <input
                className="h-11 rounded-md border border-zinc-300 bg-white px-3 text-base text-zinc-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search title, notes, assignee, status..."
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
              Status
              <select
                className="h-11 rounded-md border border-zinc-300 bg-white px-3 text-base text-zinc-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
              >
                <option value="all">All statuses</option>
                {columns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
              Priority
              <select
                className="h-11 rounded-md border border-zinc-300 bg-white px-3 text-base text-zinc-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                value={priorityFilter}
                onChange={(event) =>
                  setPriorityFilter(event.target.value as PriorityFilter)
                }
              >
                <option value="all">All priorities</option>
                {priorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {formatLabel(priority)}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="mt-auto h-11 rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-800 transition hover:border-zinc-400 hover:bg-zinc-50"
              type="button"
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
                setPriorityFilter("all");
              }}
            >
              Reset filters
            </button>
          </div>

          <form
            className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm"
            onSubmit={createTask}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-zinc-950">
                New task
              </h2>
              {message ? (
                <p className="text-sm font-medium text-cyan-700">{message}</p>
              ) : null}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 sm:col-span-2">
                Title
                <input
                  required
                  className="h-10 rounded-md border border-zinc-300 px-3 text-base outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                  value={draft.title}
                  onChange={(event) =>
                    setDraft({ ...draft, title: event.target.value })
                  }
                  placeholder="Add overdue highlighting"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 sm:col-span-2">
                Description
                <textarea
                  className="min-h-20 rounded-md border border-zinc-300 px-3 py-2 text-base outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                  value={draft.description}
                  onChange={(event) =>
                    setDraft({ ...draft, description: event.target.value })
                  }
                  placeholder="Describe the user value and acceptance checks."
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
                Assignee
                <input
                  required
                  className="h-10 rounded-md border border-zinc-300 px-3 text-base outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                  value={draft.assignee}
                  onChange={(event) =>
                    setDraft({ ...draft, assignee: event.target.value })
                  }
                  placeholder="Alex"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
                Due date
                <input
                  className="h-10 rounded-md border border-zinc-300 px-3 text-base outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                  type="date"
                  value={draft.dueDate}
                  onChange={(event) =>
                    setDraft({ ...draft, dueDate: event.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
                Status
                <select
                  className="h-10 rounded-md border border-zinc-300 px-3 text-base outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                  value={draft.status}
                  onChange={(event) =>
                    setDraft({ ...draft, status: event.target.value as Status })
                  }
                >
                  {columns.map((column) => (
                    <option key={column.id} value={column.id}>
                      {column.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
                Priority
                <select
                  className="h-10 rounded-md border border-zinc-300 px-3 text-base outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                  value={draft.priority}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      priority: event.target.value as Priority,
                    })
                  }
                >
                  {priorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {formatLabel(priority)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button
              className="h-11 rounded-md bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
              disabled={isPending}
              type="submit"
            >
              {isPending ? "Creating..." : "Create task"}
            </button>
          </form>
        </section>

        <section className="grid gap-4 xl:grid-cols-4">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter(
              (task) => task.status === column.id,
            );

            return (
              <div
                className={`flex min-h-[360px] flex-col gap-3 rounded-lg border border-zinc-200 border-t-4 bg-white p-3 shadow-sm ${column.accent}`}
                key={column.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-zinc-950">
                      {column.label}
                    </h2>
                    <p className="text-sm text-zinc-500">{column.hint}</p>
                  </div>
                  <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-700">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-3">
                  {columnTasks.length ? (
                    columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onDelete={deleteTask}
                        onUpdate={updateTask}
                      />
                    ))
                  ) : (
                    <div className="flex flex-1 items-center justify-center rounded-md border border-dashed border-zinc-300 p-4 text-center text-sm text-zinc-500">
                      No matching tasks.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}

function TaskCard({
  task,
  onDelete,
  onUpdate,
}: {
  task: TaskDTO;
  onDelete: (id: string) => Promise<void>;
  onUpdate: (id: string, input: TaskUpdateInput) => Promise<void>;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({
    title: task.title,
    description: task.description,
    assignee: task.assignee,
    status: task.status,
    priority: task.priority,
    dueDate: formatDateInput(task.dueDate),
  });
  const [isPending, startTransition] = useTransition();
  const overdue = isOverdue(task.dueDate) && task.status !== "done";

  function saveTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      await onUpdate(task.id, {
        ...draft,
        dueDate: draft.dueDate || null,
      });
      setIsEditing(false);
    });
  }

  return (
    <article className="rounded-md border border-zinc-200 bg-[#fbfbfc] p-3 shadow-sm">
      {isEditing ? (
        <form className="grid gap-2" onSubmit={saveTask}>
          <input
            required
            className="h-9 rounded-md border border-zinc-300 px-2 text-sm font-semibold outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
            value={draft.title}
            onChange={(event) =>
              setDraft({ ...draft, title: event.target.value })
            }
          />
          <textarea
            className="min-h-20 rounded-md border border-zinc-300 px-2 py-2 text-sm outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
            value={draft.description}
            onChange={(event) =>
              setDraft({ ...draft, description: event.target.value })
            }
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              className="h-9 rounded-md border border-zinc-300 px-2 text-sm outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
              value={draft.assignee}
              onChange={(event) =>
                setDraft({ ...draft, assignee: event.target.value })
              }
            />
            <input
              className="h-9 rounded-md border border-zinc-300 px-2 text-sm outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
              type="date"
              value={draft.dueDate}
              onChange={(event) =>
                setDraft({ ...draft, dueDate: event.target.value })
              }
            />
            <select
              className="h-9 rounded-md border border-zinc-300 px-2 text-sm outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
              value={draft.status}
              onChange={(event) =>
                setDraft({ ...draft, status: event.target.value as Status })
              }
            >
              {columns.map((column) => (
                <option key={column.id} value={column.id}>
                  {column.label}
                </option>
              ))}
            </select>
            <select
              className="h-9 rounded-md border border-zinc-300 px-2 text-sm outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
              value={draft.priority}
              onChange={(event) =>
                setDraft({ ...draft, priority: event.target.value as Priority })
              }
            >
              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {formatLabel(priority)}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              className="h-9 rounded-md bg-zinc-950 text-sm font-semibold text-white disabled:bg-zinc-400"
              disabled={isPending}
              type="submit"
            >
              {isPending ? "Saving..." : "Save"}
            </button>
            <button
              className="h-9 rounded-md border border-zinc-300 bg-white text-sm font-semibold text-zinc-700"
              type="button"
              onClick={() => {
                setDraft({
                  title: task.title,
                  description: task.description,
                  assignee: task.assignee,
                  status: task.status,
                  priority: task.priority,
                  dueDate: formatDateInput(task.dueDate),
                });
                setIsEditing(false);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="grid gap-3">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-sm font-semibold leading-5 text-zinc-950">
              {task.title}
            </h3>
            <span
              className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ring-1 ${priorityStyles[task.priority]}`}
            >
              {formatLabel(task.priority)}
            </span>
          </div>
          <p className="text-sm leading-6 text-zinc-600">{task.description}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500">
            <span className="rounded-full bg-zinc-100 px-2 py-1">
              {task.assignee}
            </span>
            <span
              className={`rounded-full px-2 py-1 ${
                overdue
                  ? "bg-rose-50 text-rose-700"
                  : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {task.dueDate ? formatDisplayDate(task.dueDate) : "No due date"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              className="h-9 rounded-md border border-zinc-300 bg-white text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
              type="button"
              onClick={() => setIsEditing(true)}
            >
              Edit
            </button>
            <button
              className="h-9 rounded-md border border-rose-200 bg-white text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
              type="button"
              onClick={() => void onDelete(task.id)}
            >
              Delete
            </button>
          </div>
          <select
            className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
            value={task.status}
            onChange={(event) =>
              void onUpdate(task.id, { status: event.target.value as Status })
            }
          >
            {columns.map((column) => (
              <option key={column.id} value={column.id}>
                Move to {column.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </article>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2">
      <div className="text-lg font-semibold leading-5 text-zinc-950">
        {value}
      </div>
      <div className="mt-1 text-xs font-medium uppercase text-zinc-500">
        {label}
      </div>
    </div>
  );
}

async function requestTask(
  url: string,
  options: { method: "POST" | "PATCH"; body: unknown },
) {
  const response = await fetch(url, {
    method: options.method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(options.body),
  });
  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error ?? "Unable to save task.");
  }

  return payload.task as TaskDTO;
}

function formatLabel(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDateInput(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

function formatDisplayDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function isOverdue(value: string | null) {
  if (!value) return false;

  const dueDate = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return dueDate < today;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  return "Something went wrong.";
}
