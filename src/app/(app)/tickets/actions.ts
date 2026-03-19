"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";

export async function createTicketAction(formData: FormData) {
  const workspace = await requireWorkspace();

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || undefined;
  const urgency = String(formData.get("urgency") ?? "MEDIUM") as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  const projectId = String(formData.get("projectId") ?? "").trim() || undefined;
  const taskId = String(formData.get("taskId") ?? "").trim() || undefined;

  if (title.length < 3) return;

  let clientId: string | undefined;
  if (projectId) {
    const project = await db.project.findFirst({ where: { id: projectId, workspaceId: workspace.id } });
    clientId = project?.clientId;
  }

  const ticket = await db.ticket.create({
    data: {
      workspaceId: workspace.id,
      title,
      description,
      urgency,
      projectId,
      taskId,
      clientId,
      ownerId: process.env.MVP_USER_ID ?? "owner_seed",
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Ticket",
      entityId: ticket.id,
      action: "created",
      changes: { title, description, urgency, projectId, taskId },
    },
  });

  revalidatePath("/tickets");
}

export async function addTicketCommentAction(formData: FormData) {
  const workspace = await requireWorkspace();

  const ticketId = String(formData.get("ticketId") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();

  if (!ticketId || !body) return;

  const ticket = await db.ticket.findFirst({ where: { id: ticketId, workspaceId: workspace.id } });
  if (!ticket) return;

  const comment = await db.ticketComment.create({
    data: {
      ticketId,
      body,
      authorId: process.env.MVP_USER_ID ?? "owner_seed",
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "TicketComment",
      entityId: comment.id,
      action: "created",
      changes: { ticketId, body },
    },
  });

  revalidatePath("/tickets");
}
