import { fail, ok } from "@/lib/api/response";
import { requireWorkspace } from "@/lib/api/workspace";
import { db } from "@/lib/db";
import { createDealSchema } from "@/lib/validation/schemas";
import { requirePermission } from "@/lib/auth/permissions";

export async function GET() {
  const workspace = await requireWorkspace();
  const data = await db.deal.findMany({
    where: { workspaceId: workspace.id },
    orderBy: { updatedAt: "desc" },
    include: { organization: true, pipeline: true, stage: true },
  });

  return ok(data);
}

export async function POST(request: Request) {
  const denied = requirePermission("crm.write");
  if (denied) return denied;

  const workspace = await requireWorkspace();
  const json = await request.json().catch(() => null);

  const parsed = createDealSchema.safeParse(json);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid payload");

  const deal = await db.deal.create({
    data: {
      workspaceId: workspace.id,
      pipelineId: parsed.data.pipelineId,
      stageId: parsed.data.stageId,
      organizationId: parsed.data.organizationId,
      title: parsed.data.title,
      valueCents: parsed.data.valueCents,
      expectedCloseAt: parsed.data.expectedCloseAt ? new Date(parsed.data.expectedCloseAt) : undefined,
      tags: parsed.data.tags,
      status: "LEAD",
    },
  });

  await db.auditLog.create({
    data: {
      workspaceId: workspace.id,
      entityType: "Deal",
      entityId: deal.id,
      action: "created",
      changes: parsed.data,
    },
  });

  return ok(deal, { status: 201 });
}
