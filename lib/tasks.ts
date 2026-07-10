import { TaskPriority, TaskStatus, type Task } from "@prisma/client";

export type TaskDTO = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskCreateInput = {
  title: string;
  description: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee: string;
  dueDate?: string | null;
};

export type TaskUpdateInput = Partial<TaskCreateInput>;

export const taskStatuses = Object.values(TaskStatus);
export const taskPriorities = Object.values(TaskPriority);

export function serializeTask(task: Task): TaskDTO {
  return {
    ...task,
    dueDate: task.dueDate?.toISOString() ?? null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

export function parseTaskCreateInput(value: unknown): TaskCreateInput {
  const input = readObject(value);
  const title = readRequiredString(input.title, "title");
  const description = readString(input.description, "description");
  const assignee = readRequiredString(input.assignee, "assignee");
  const status = readEnum(input.status, taskStatuses, "status", TaskStatus.todo);
  const priority = readEnum(
    input.priority,
    taskPriorities,
    "priority",
    TaskPriority.medium,
  );
  const dueDate = readDate(input.dueDate, "dueDate");

  return { title, description, assignee, status, priority, dueDate };
}

export function parseTaskUpdateInput(value: unknown): TaskUpdateInput {
  const input = readObject(value);
  const output: TaskUpdateInput = {};

  if ("title" in input) output.title = readRequiredString(input.title, "title");
  if ("description" in input) {
    output.description = readString(input.description, "description");
  }
  if ("assignee" in input) {
    output.assignee = readRequiredString(input.assignee, "assignee");
  }
  if ("status" in input) {
    output.status = readEnum(input.status, taskStatuses, "status");
  }
  if ("priority" in input) {
    output.priority = readEnum(input.priority, taskPriorities, "priority");
  }
  if ("dueDate" in input) output.dueDate = readDate(input.dueDate, "dueDate");

  if (Object.keys(output).length === 0) {
    throw new Error("At least one task field is required.");
  }

  return output;
}

function readObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Request body must be an object.");
  }

  return value as Record<string, unknown>;
}

function readRequiredString(value: unknown, field: string) {
  const parsed = readString(value, field).trim();

  if (!parsed) {
    throw new Error(`${field} is required.`);
  }

  return parsed;
}

function readString(value: unknown, field: string) {
  if (typeof value !== "string") {
    throw new Error(`${field} must be a string.`);
  }

  return value.trim();
}

function readEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  field: string,
  fallback?: T,
) {
  if (value === undefined && fallback !== undefined) return fallback;

  if (typeof value !== "string" || !allowed.includes(value as T)) {
    throw new Error(`${field} must be one of: ${allowed.join(", ")}.`);
  }

  return value as T;
}

function readDate(value: unknown, field: string) {
  if (value === undefined || value === null || value === "") return null;

  if (typeof value !== "string") {
    throw new Error(`${field} must be an ISO date string or null.`);
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`${field} must be a valid date.`);
  }

  return parsed.toISOString();
}
