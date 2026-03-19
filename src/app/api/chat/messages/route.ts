import { fail, ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { createMessageSchema } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  const workspace = await requireWorkspace();
  const { searchParams } = new URL(request.url);
  const channelId = searchParams.get("channelId");
  if (!channelId) return fail("channelId is required");

  const channel = await db.chatChannel.findFirst({ where: { id: channelId, workspaceId: workspace.id } });
  if (!channel) return fail("Channel not found", 404);

  const data = await db.chatMessage.findMany({
    where: { channelId },
    include: { author: { select: { id: true, name: true } } },
    orderBy: { createdAt: "asc" },
    take: 200,
  });

  return ok(data);
}

export async function POST(request: Request) {
  const workspace = await requireWorkspace();
  const json = await request.json().catch(() => null);
  const parsed = createMessageSchema.safeParse(json);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid payload");

  const channel = await db.chatChannel.findFirst({ where: { id: parsed.data.channelId, workspaceId: workspace.id } });
  if (!channel) return fail("Channel not found", 404);

  const message = await db.chatMessage.create({
    data: {
      channelId: parsed.data.channelId,
      authorId: process.env.MVP_USER_ID ?? "owner_seed",
      body: parsed.data.body,
      type: parsed.data.type,
      mentions: [],
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "ChatMessage",
      entityId: message.id,
      action: "created",
      changes: parsed.data,
    },
  });

  return ok(message, { status: 201 });
}
