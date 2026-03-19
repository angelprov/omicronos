"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";

export async function markNotificationReadAction(formData: FormData) {
  const workspace = await requireWorkspace();
  const id = String(formData.get("id") ?? "").trim();
  const userId = process.env.MVP_USER_ID ?? "owner_seed";
  if (!id) return;

  await db.notification.updateMany({
    where: { id, workspaceId: workspace.id, userId, readAt: null },
    data: { readAt: new Date() },
  });

  revalidatePath("/notifications");
}

export async function markAllNotificationsReadAction() {
  const workspace = await requireWorkspace();
  const userId = process.env.MVP_USER_ID ?? "owner_seed";

  await db.notification.updateMany({
    where: { workspaceId: workspace.id, userId, readAt: null },
    data: { readAt: new Date() },
  });

  revalidatePath("/notifications");
}
