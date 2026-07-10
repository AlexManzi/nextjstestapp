import { PrismaClient, TaskPriority, TaskStatus } from "@prisma/client";

const prisma = new PrismaClient();

const tasks = [
  {
    title: "Polish board empty states",
    description:
      "Make sure each column explains what belongs there when it has no cards.",
    status: TaskStatus.todo,
    priority: TaskPriority.medium,
    assignee: "Alex",
    dueDate: new Date("2026-07-12T12:00:00.000Z"),
  },
  {
    title: "Add candidate search filter",
    description:
      "Practice turning a vague prompt into a scoped filter interaction.",
    status: TaskStatus.in_progress,
    priority: TaskPriority.high,
    assignee: "Maya",
    dueDate: new Date("2026-07-10T12:00:00.000Z"),
  },
  {
    title: "Review API validation errors",
    description:
      "Confirm malformed task updates return useful responses for the UI.",
    status: TaskStatus.review,
    priority: TaskPriority.high,
    assignee: "Sam",
    dueDate: new Date("2026-07-11T12:00:00.000Z"),
  },
  {
    title: "Seed interview practice data",
    description:
      "Create realistic local data so the app feels complete on first run.",
    status: TaskStatus.done,
    priority: TaskPriority.low,
    assignee: "Alex",
    dueDate: new Date("2026-07-08T12:00:00.000Z"),
  },
];

async function main() {
  await prisma.task.deleteMany();
  await prisma.task.createMany({ data: tasks });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
