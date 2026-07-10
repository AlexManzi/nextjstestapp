import { KanbanBoard } from "@/app/components/kanban-board";
import { prisma } from "@/lib/prisma";
import { serializeTask } from "@/lib/tasks";

export const dynamic = "force-dynamic";

export default async function Home() {
  const tasks = await prisma.task.findMany({
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
  });

  return <KanbanBoard initialTasks={tasks.map(serializeTask)} />;
}
