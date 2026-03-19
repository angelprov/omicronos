import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";

export async function getNotificationsReadModel() {
  const workspace = await requireWorkspace();
  const userId = process.env.MVP_USER_ID ?? "owner_seed";

  const [items, unreadCount] = await Promise.all([
    db.notification.findMany({
      where: { workspaceId: workspace.id, userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    db.notification.count({ where: { workspaceId: workspace.id, userId, readAt: null } }),
  ]);

  return { items, unreadCount };
}
