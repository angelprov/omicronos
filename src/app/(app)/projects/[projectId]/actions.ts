"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";

export async function updateTaskStatusAction(formData: FormData) {
  const workspace = await requireWorkspace();

  const taskId = String(formData.get("taskId") ?? "").trim();
  const projectId = String(formData.get("projectId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim() as
    | "TODO"
    | "IN_PROGRESS"
    | "BLOCKED"
    | "REVIEW"
    | "DONE"
    | "CANCELLED";

  if (!taskId || !projectId || !status) return;

  const task = await db.task.findFirst({ where: { id: taskId, workspaceId: workspace.id, projectId } });
  if (!task) return;

  const updated = await db.task.update({ where: { id: taskId }, data: { status } });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Task",
      entityId: updated.id,
      action: "status_updated",
      changes: { from: task.status, to: status },
    },
  });

  revalidatePath(`/projects/${projectId}`);
}

export async function createProjectTaskAction(formData: FormData) {
  const workspace = await requireWorkspace();

  const projectId = String(formData.get("projectId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();

  if (!projectId || title.length < 3) return;

  const task = await db.task.create({
    data: {
      workspaceId: workspace.id,
      projectId,
      title,
      status: "TODO",
      priority: "MEDIUM",
      createdById: process.env.MVP_USER_ID ?? "owner_seed",
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Task",
      entityId: task.id,
      action: "created",
      changes: { projectId, title },
    },
  });

  revalidatePath(`/projects/${projectId}`);
}
