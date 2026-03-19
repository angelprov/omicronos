import { fail, ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { updateTaskSchema } from "@/lib/validation/schemas";
import { requirePermission } from "@/lib/auth/permissions";

type Params = Promise<{ taskId: string }>;

export async function PATCH(request: Request, { params }: { params: Params }) {
  const denied = requirePermission("task.write");
  if (denied) return denied;

  const workspace = await requireWorkspace();
  const { taskId } = await params;

  const json = await request.json().catch(() => null);
  const parsed = updateTaskSchema.safeParse(json);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid payload");

  const existing = await db.task.findFirst({ where: { id: taskId, workspaceId: workspace.id } });
  if (!existing) return fail("Task not found", 404);

  const updated = await db.task.update({
    where: { id: taskId },
    data: {
      status: parsed.data.status,
      assigneeId: parsed.data.assigneeId ?? undefined,
      priority: parsed.data.priority,
      dueDate:
        parsed.data.dueDate === null
          ? null
          : parsed.data.dueDate
            ? new Date(parsed.data.dueDate)
            : undefined,
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Task",
      entityId: updated.id,
      action: "updated",
      changes: parsed.data,
    },
  });

  return ok(updated);
}
