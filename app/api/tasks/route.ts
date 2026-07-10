import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { parseTaskCreateInput, serializeTask } from "@/lib/tasks";

export async function GET() {
  const tasks = await prisma.task.findMany({
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
  });

  return Response.json({ tasks: tasks.map(serializeTask) });
}

export async function POST(request: Request) {
  try {
    const input = parseTaskCreateInput(await request.json());
    const task = await prisma.task.create({
      data: {
        ...input,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
      },
    });

    return Response.json({ task: serializeTask(task) }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: getErrorMessage(error) },
      { status: error instanceof Prisma.PrismaClientKnownRequestError ? 500 : 400 },
    );
  }
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  return "Unable to process task request.";
}
