import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { parseTaskUpdateInput, serializeTask } from "@/lib/tasks";

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/tasks/[id]">,
) {
  const { id } = await context.params;

  try {
    const input = parseTaskUpdateInput(await request.json());
    const task = await prisma.task.update({
      where: { id },
      data: {
        ...input,
        dueDate:
          "dueDate" in input
            ? input.dueDate
              ? new Date(input.dueDate)
              : null
            : undefined,
      },
    });

    return Response.json({ task: serializeTask(task) });
  } catch (error) {
    return Response.json(
      { error: getErrorMessage(error) },
      { status: getStatusCode(error) },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/tasks/[id]">,
) {
  const { id } = await context.params;

  try {
    await prisma.task.delete({ where: { id } });

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      { error: getErrorMessage(error) },
      { status: getStatusCode(error) },
    );
  }
}

function getStatusCode(error: unknown) {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  ) {
    return 404;
  }

  return error instanceof Prisma.PrismaClientKnownRequestError ? 500 : 400;
}

function getErrorMessage(error: unknown) {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  ) {
    return "Task not found.";
  }

  if (error instanceof Error) return error.message;

  return "Unable to process task request.";
}
