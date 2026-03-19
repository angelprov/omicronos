import { fail, ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { createOrganizationSchema } from "@/lib/validation/schemas";
import { requirePermission } from "@/lib/auth/permissions";

export async function GET() {
  const workspace = await requireWorkspace();
  const data = await db.organization.findMany({
    where: { workspaceId: workspace.id },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { contacts: true, deals: true } } },
  });

  return ok(data);
}

export async function POST(request: Request) {
  const denied = requirePermission("crm.write");
  if (denied) return denied;

  const workspace = await requireWorkspace();
  const json = await request.json().catch(() => null);

  const parsed = createOrganizationSchema.safeParse(json);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid payload");

  const org = await db.organization.create({
    data: {
      workspaceId: workspace.id,
      ...parsed.data,
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Organization",
      entityId: org.id,
      action: "created",
      changes: parsed.data,
    },
  });

  return ok(org, { status: 201 });
}
