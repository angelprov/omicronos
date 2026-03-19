"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";

export async function createChannelAction(formData: FormData) {
  const workspace = await requireWorkspace();

  const name = String(formData.get("name") ?? "").trim();
  const projectId = String(formData.get("projectId") ?? "").trim() || undefined;
  const ticketId = String(formData.get("ticketId") ?? "").trim() || undefined;

  if (name.length < 2) return;

  const channel = await db.chatChannel.create({
    data: {
      workspaceId: workspace.id,
      name,
      projectId,
      ticketId,
      isPrivate: false,
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "ChatChannel",
      entityId: channel.id,
      action: "created",
      changes: { name, projectId, ticketId },
    },
  });

  revalidatePath("/chat");
}

export async function sendMessageAction(formData: FormData) {
  const workspace = await requireWorkspace();

  const channelId = String(formData.get("channelId") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();

  if (!channelId || !body) return;

  const channel = await db.chatChannel.findFirst({ where: { id: channelId, workspaceId: workspace.id } });
  if (!channel) return;

  const message = await db.chatMessage.create({
    data: {
      channelId,
      body,
      authorId: process.env.MVP_USER_ID ?? "owner_seed",
      type: "TEXT",
      mentions: [],
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "ChatMessage",
      entityId: message.id,
      action: "created",
      changes: { channelId, body },
    },
  });

  revalidatePath("/chat");
}
