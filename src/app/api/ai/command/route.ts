import { ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  const workspace = await requireWorkspace();
  const body = (await request.json().catch(() => ({}))) as { command?: string };
  const command = (body.command ?? "").toLowerCase().trim();

  if (command.startsWith("create task")) {
    const title = body.command?.replace(/create task/i, "").trim() || "AI command task";
    const task = await db.task.create({
      data: {
        workspaceId: workspace.id,
        title,
        priority: "MEDIUM",
        createdById: process.env.MVP_USER_ID ?? "owner_seed",
      },
    });
    await db.aIEvent.create({
      data: {
        workspaceId: workspace.id,
        eventType: "ai.command.executed",
        title: "AI command created task",
        detail: task.title,
      },
    });
    return ok({ executed: true, action: "task.created", id: task.id });
  }

  if (command.startsWith("create ticket")) {
    const title = body.command?.replace(/create ticket/i, "").trim() || "AI command ticket";
    const ticket = await db.ticket.create({
      data: {
        workspaceId: workspace.id,
        title,
        urgency: "MEDIUM",
        ownerId: process.env.MVP_USER_ID ?? "owner_seed",
      },
    });
    await db.aIEvent.create({
      data: {
        workspaceId: workspace.id,
        eventType: "ai.command.executed",
        title: "AI command created ticket",
        detail: ticket.title,
      },
    });
    return ok({ executed: true, action: "ticket.created", id: ticket.id });
  }

  return ok({ executed: false, message: "Command not recognized. Try: create task <title> or create ticket <title>." });
}
