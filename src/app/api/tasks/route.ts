import { fail, ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { createTaskSchema } from "@/lib/validation/schemas";
import { requirePermission } from "@/lib/auth/permissions";

export async function GET() {
  const workspace = await requireWorkspace();
  const data = await db.task.findMany({
    where: { workspaceId: workspace.id },
    orderBy: { updatedAt: "desc" },
    include: {
      project: true,
      assignee: { select: { id: true, name: true, email: true } },
      subtasks: true,
    },
  });

  return ok(data);
}

export async function POST(request: Request) {
  const denied = requirePermission("task.write");
  if (denied) return denied;

  const workspace = await requireWorkspace();
  const json = await request.json().catch(() => null);

  const parsed = createTaskSchema.safeParse(json);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid payload");

  const task = await db.task.create({
    data: {
      workspaceId: workspace.id,
      projectId: parsed.data.projectId,
      title: parsed.data.title,
      description: parsed.data.description,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
      assigneeId: parsed.data.assigneeId,
      priority: parsed.data.priority,
      createdById: process.env.MVP_USER_ID ?? "owner_seed",
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Task",
      entityId: task.id,
      action: "created",
      changes: parsed.data,
    },
  });

  return ok(task, { status: 201 });
}
