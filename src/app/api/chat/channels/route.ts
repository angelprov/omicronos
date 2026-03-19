import { fail, ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { createChannelSchema } from "@/lib/validation/schemas";

export async function GET() {
  const workspace = await requireWorkspace();
  const data = await db.chatChannel.findMany({
    where: { workspaceId: workspace.id },
    include: { _count: { select: { messages: true } } },
    orderBy: { createdAt: "asc" },
  });

  return ok(data);
}

export async function POST(request: Request) {
  const workspace = await requireWorkspace();
  const json = await request.json().catch(() => null);
  const parsed = createChannelSchema.safeParse(json);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid payload");

  const channel = await db.chatChannel.create({
    data: {
      workspaceId: workspace.id,
      name: parsed.data.name,
      projectId: parsed.data.projectId,
      ticketId: parsed.data.ticketId,
      isPrivate: parsed.data.isPrivate ?? false,
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "ChatChannel",
      entityId: channel.id,
      action: "created",
      changes: parsed.data,
    },
  });

  return ok(channel, { status: 201 });
}
