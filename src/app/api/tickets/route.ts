import { fail, ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { createTicketSchema } from "@/lib/validation/schemas";

export async function GET() {
  const workspace = await requireWorkspace();
  const data = await db.ticket.findMany({
    where: { workspaceId: workspace.id },
    include: {
      client: { include: { organization: true } },
      project: true,
      task: true,
      owner: { select: { id: true, name: true } },
      comments: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  return ok(data);
}

export async function POST(request: Request) {
  const workspace = await requireWorkspace();
  const json = await request.json().catch(() => null);

  const parsed = createTicketSchema.safeParse(json);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid payload");

  const ticket = await db.ticket.create({
    data: {
      workspaceId: workspace.id,
      clientId: parsed.data.clientId,
      projectId: parsed.data.projectId,
      taskId: parsed.data.taskId,
      title: parsed.data.title,
      description: parsed.data.description,
      urgency: parsed.data.urgency,
      ownerId: process.env.MVP_USER_ID ?? "owner_seed",
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Ticket",
      entityId: ticket.id,
      action: "created",
      changes: parsed.data,
    },
  });

  return ok(ticket, { status: 201 });
}
