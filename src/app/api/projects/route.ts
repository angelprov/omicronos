import { fail, ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { createProjectSchema } from "@/lib/validation/schemas";
import { requirePermission } from "@/lib/auth/permissions";

export async function GET() {
  const workspace = await requireWorkspace();
  const data = await db.project.findMany({
    where: { workspaceId: workspace.id },
    orderBy: { updatedAt: "desc" },
    include: {
      client: { include: { organization: true } },
      _count: { select: { tasks: true, tickets: true } },
    },
  });

  return ok(data);
}

export async function POST(request: Request) {
  const denied = requirePermission("project.write");
  if (denied) return denied;

  const workspace = await requireWorkspace();
  const json = await request.json().catch(() => null);

  const parsed = createProjectSchema.safeParse(json);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid payload");

  const project = await db.project.create({
    data: {
      workspaceId: workspace.id,
      clientId: parsed.data.clientId,
      name: parsed.data.name,
      description: parsed.data.description,
      startDate: parsed.data.startDate ? new Date(parsed.data.startDate) : undefined,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
      tags: parsed.data.tags,
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Project",
      entityId: project.id,
      action: "created",
      changes: parsed.data,
    },
  });

  return ok(project, { status: 201 });
}
