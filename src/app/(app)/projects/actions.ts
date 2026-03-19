"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireWorkspace } from "@/lib/api/workspace";

export async function createProjectAction(formData: FormData) {
  const workspace = await requireWorkspace();

  const name = String(formData.get("name") ?? "").trim();
  const clientId = String(formData.get("clientId") ?? "").trim();
  const dueDate = String(formData.get("dueDate") ?? "").trim();

  if (name.length < 3 || !clientId) return;

  const project = await db.project.create({
    data: {
      workspaceId: workspace.id,
      clientId,
      name,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      tags: [],
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Project",
      entityId: project.id,
      action: "created",
      changes: { name, clientId, dueDate },
    },
  });

  revalidatePath("/projects");
}

export async function createTaskAction(formData: FormData) {
  const workspace = await requireWorkspace();

  const projectId = String(formData.get("projectId") ?? "").trim() || undefined;
  const title = String(formData.get("title") ?? "").trim();
  const priority = String(formData.get("priority") ?? "MEDIUM").trim() as "LOW" | "MEDIUM" | "HIGH" | "URGENT";

  if (title.length < 3) return;

  const task = await db.task.create({
    data: {
      workspaceId: workspace.id,
      projectId,
      title,
      priority,
      createdById: process.env.MVP_USER_ID ?? "owner_seed",
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Task",
      entityId: task.id,
      action: "created",
      changes: { projectId, title, priority },
    },
  });

  revalidatePath("/projects");
}
