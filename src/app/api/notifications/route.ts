import { fail, ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";

export async function GET() {
  const workspace = await requireWorkspace();
  const userId = process.env.MVP_USER_ID ?? "owner_seed";

  const data = await db.notification.findMany({
    where: { workspaceId: workspace.id, userId },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return ok(data);
}

export async function PATCH(request: Request) {
  const workspace = await requireWorkspace();
  const userId = process.env.MVP_USER_ID ?? "owner_seed";
  const body = (await request.json().catch(() => ({}))) as { id?: string; markAllRead?: boolean };

  if (body.markAllRead) {
    const updated = await db.notification.updateMany({
      where: { workspaceId: workspace.id, userId, readAt: null },
      data: { readAt: new Date() },
    });
    return ok({ updated: updated.count });
  }

  if (!body.id) return fail("id or markAllRead required");

  const item = await db.notification.findFirst({ where: { id: body.id, workspaceId: workspace.id, userId } });
  if (!item) return fail("Notification not found", 404);

  const updated = await db.notification.update({
    where: { id: item.id },
    data: { readAt: new Date() },
  });

  return ok(updated);
}
